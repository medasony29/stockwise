const test = require("node:test");
const assert = require("node:assert/strict");
const Product = require("../models/Product");
const { extractProductPayload } = require("../controllers/productController");
const { errorHandler } = require("../middleware/errorMiddleware");
const { getAllowedOrigins, corsOptions } = require("../config/corsOptions");
const { validateMovementPayload } = require("../controllers/stockMovementController");
const {
  buildMovementDocument,
  isTransactionUnsupportedError,
} = require("../utils/stockMovementHelper");

const validProduct = {
  name: "Widget",
  sku: "  abc-123 ",
  category: "Tools",
  quantity: 3,
  price: 2.5,
};

test("normalizes SKU values from payloads and model writes", () => {
  const { payload, errors } = extractProductPayload(validProduct);

  assert.deepEqual(errors, []);
  assert.equal(payload.sku, "ABC-123");
  assert.equal(new Product({ ...validProduct }).sku, "ABC-123");
});

test("rejects malformed, non-scalar, and non-finite numeric values", () => {
  for (const quantity of [" ", [], {}, "not-a-number", true, Infinity]) {
    const { errors } = extractProductPayload({ ...validProduct, quantity });
    assert.notEqual(errors.length, 0, `accepted quantity ${String(quantity)}`);
  }

  const { errors } = extractProductPayload({ ...validProduct, quantity: 1.5 });
  assert.match(errors[0], /whole number/);
});

test("requires every product field for PUT payloads", () => {
  const { errors } = extractProductPayload({ name: "Widget" });

  assert.ok(errors.length > 0);
  assert.match(errors[0], /SKU is required/);
});

test("returns a generic 500 response and logs the internal error", () => {
  const originalError = console.error;
  let loggedError;
  let status;
  let body;
  console.error = (...args) => {
    loggedError = args;
  };

  try {
    errorHandler(
      new Error("sensitive database detail"),
      {},
      {
        status(code) {
          status = code;
          return this;
        },
        json(value) {
          body = value;
          return this;
        },
      },
      () => {},
    );
  } finally {
    console.error = originalError;
  }

  assert.equal(status, 500);
  assert.deepEqual(body, { message: "Internal server error" });
  assert.match(loggedError[1].message, /sensitive database detail/);
});

test("uses configured CORS origins and permits requests without an Origin header", async () => {
  assert.deepEqual(
    getAllowedOrigins("https://stockwise.example, https://admin.example"),
    ["https://stockwise.example", "https://admin.example"],
  );

  const checkOrigin = (origin) =>
    new Promise((resolve, reject) => {
      corsOptions.origin(origin, (error, allowed) => {
        if (error) reject(error);
        else resolve(allowed);
      });
    });

  assert.equal(await checkOrigin("http://localhost:5173"), true);
  assert.equal(await checkOrigin("https://unlisted.example"), false);
  assert.equal(await checkOrigin(undefined), true);
});

test("validates stock movement payloads and requires positive integer quantity", () => {
  const validId = "6b23c54bc2d888276d29be30";
  const good = validateMovementPayload({
    productId: validId,
    movementType: "in",
    quantity: 5,
    note: "Restock delivery",
  });
  assert.deepEqual(good.errors, []);
  assert.equal(good.payload.movementType, "IN");
  assert.equal(good.payload.quantity, 5);

  for (const qty of [0, -2, 1.5, " ", "abc", true]) {
    const bad = validateMovementPayload({
      productId: validId,
      movementType: "OUT",
      quantity: qty,
    });
    assert.notEqual(bad.errors.length, 0, `accepted movement quantity ${String(qty)}`);
  }

  const badId = validateMovementPayload({
    productId: "not-valid",
    movementType: "IN",
    quantity: 2,
  });
  assert.notEqual(badId.errors.length, 0);
});

test("does not build movement records when quantity has not changed", () => {
  const product = { _id: "6b23c54bc2d888276d29be30", name: "Wireless Mouse", sku: "WM001" };

  assert.equal(
    buildMovementDocument({ product, previousQuantity: 10, newQuantity: 10 }),
    null
  );

  const addition = buildMovementDocument({
    product,
    previousQuantity: 10,
    newQuantity: 18,
    note: "Supplier restock",
  });
  assert.equal(addition.movementType, "IN");
  assert.equal(addition.quantityChange, 8);

  const reduction = buildMovementDocument({
    product,
    previousQuantity: 18,
    newQuantity: 12,
    note: "Order fulfillment",
  });
  assert.equal(reduction.movementType, "OUT");
  assert.equal(reduction.quantityChange, 6);
});

test("detects standalone MongoDB transaction-unsupported errors including wrapped originalError", () => {
  const wrapped = new Error(
    "This MongoDB deployment does not support retryable writes. Please add retryWrites=false to your connection string."
  );
  wrapped.originalError = {
    code: 20,
    codeName: "IllegalOperation",
    message: "Transaction numbers are only allowed on a replica set member or mongos",
  };

  assert.equal(isTransactionUnsupportedError(wrapped), true);
  assert.equal(isTransactionUnsupportedError(new Error("Validation failed")), false);
});

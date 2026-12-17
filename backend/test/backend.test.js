const test = require("node:test");
const assert = require("node:assert/strict");
const Product = require("../models/Product");
const { extractProductPayload } = require("../controllers/productController");
const { errorHandler } = require("../middleware/errorMiddleware");
const { getAllowedOrigins, corsOptions } = require("../config/corsOptions");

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

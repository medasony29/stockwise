const mongoose = require("mongoose");
const Product = require("../models/Product");
const {
  buildMovementDocument,
  createMovementRecord,
  runWithOptionalTransaction,
} = require("../utils/stockMovementHelper");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateRequiredText = (value, label) => {
  if (typeof value !== "string" || value.trim().length === 0) {
    return `${label} is required and cannot be empty`;
  }
  return null;
};

const parseNonNegativeNumber = (value, label, { integerOnly = false } = {}) => {
  if (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return { error: `${label} is required` };
  }
  if (
    typeof value !== "number" &&
    (typeof value !== "string" ||
      !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim()))
  ) {
    return { error: `${label} must be a valid number` };
  }

  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return { error: `${label} must be a number of 0 or greater` };
  }
  if (integerOnly && !Number.isInteger(num)) {
    return { error: `${label} must be a whole number` };
  }

  return { value: num };
};

const extractProductPayload = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: ["Request body must be a JSON object"] };
  }

  const payload = {};
  const errors = [];

  const textFields = [
    { key: "name", label: "Product name" },
    { key: "sku", label: "SKU" },
    { key: "category", label: "Category" },
  ];

  for (const { key, label } of textFields) {
    const error = validateRequiredText(body[key], label);
    if (error) {
      errors.push(error);
    } else {
      const text = body[key].trim();
      payload[key] = key === "sku" ? text.toUpperCase() : text;
    }
  }

  const numericFields = [
    { key: "quantity", label: "Quantity", integerOnly: true },
    { key: "price", label: "Price", integerOnly: false },
  ];

  for (const { key, label, integerOnly } of numericFields) {
    const result = parseNonNegativeNumber(body[key], label, { integerOnly });
    if (result.error) {
      errors.push(result.error);
    } else {
      payload[key] = result.value;
    }
  }

  return { payload, errors };
};

const findDuplicateSku = async (sku, excludeId = null) => {
  const query = {
    sku: new RegExp(`^${escapeRegex(sku)}$`, "i"),
  };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  return Product.findOne(query).lean();
};

// Add a product
const addProduct = async (req, res, next) => {
  try {
    const { payload, errors } = extractProductPayload(req.body, { partial: false });
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const existingSku = await findDuplicateSku(payload.sku);
    if (existingSku) {
      return res.status(409).json({
        message: `A product with SKU "${payload.sku}" already exists`,
      });
    }

    const product = await runWithOptionalTransaction(async (session) => {
      const created = session
        ? (await Product.create([payload], { session }))[0]
        : await Product.create(payload);

      if (created.quantity > 0) {
        const movementDoc = buildMovementDocument({
          product: created,
          previousQuantity: 0,
          newQuantity: created.quantity,
          note: "Initial stock on product creation",
        });

        try {
          await createMovementRecord(movementDoc, session);
        } catch (movementError) {
          if (!session) {
            await Product.findByIdAndDelete(created._id).catch(() => {});
          }
          throw movementError;
        }
      }

      return created;
    });

    return res.status(201).json(product);
  } catch (error) {
    return next(error);
  }
};

// Get all products (supports optional search and category filters)
const getProducts = async (req, res, next) => {
  try {
    const filter = {};
    const { search, category } = req.query;

    if (typeof category === "string" && category.trim() && category !== "All") {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
    }

    if (typeof search === "string" && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: searchRegex }, { sku: searchRegex }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(products);
  } catch (error) {
    return next(error);
  }
};

// Update a product
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const { payload, errors } = extractProductPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    if (payload.sku) {
      const existingSku = await findDuplicateSku(payload.sku, id);
      if (existingSku) {
        return res.status(409).json({
          message: `A product with SKU "${payload.sku}" already exists`,
        });
      }
    }

    const product = await runWithOptionalTransaction(async (session) => {
      const existingQuery = Product.findById(id);
      if (session) existingQuery.session(session);
      const existing = await existingQuery.lean();

      if (!existing) {
        return null;
      }

      const options = session
        ? { new: true, runValidators: true, session }
        : { new: true, runValidators: true };

      const updated = await Product.findByIdAndUpdate(id, payload, options);
      if (!updated) {
        return null;
      }

      if (updated.quantity !== existing.quantity) {
        const movementDoc = buildMovementDocument({
          product: updated,
          previousQuantity: existing.quantity,
          newQuantity: updated.quantity,
          note:
            updated.quantity > existing.quantity
              ? "Stock increased via product update"
              : "Stock reduced via product update",
        });

        try {
          await createMovementRecord(movementDoc, session);
        } catch (movementError) {
          if (!session) {
            await Product.findByIdAndUpdate(id, {
              name: existing.name,
              sku: existing.sku,
              category: existing.category,
              quantity: existing.quantity,
              price: existing.price,
            }).catch(() => {});
          }
          throw movementError;
        }
      }

      return updated;
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json(product);
  } catch (error) {
    return next(error);
  }
};

// Delete a product
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await runWithOptionalTransaction(async (session) => {
      const options = session ? { session } : {};
      const deleted = await Product.findByIdAndDelete(id, options);

      if (!deleted) {
        return null;
      }

      if (deleted.quantity > 0) {
        const movementDoc = buildMovementDocument({
          product: deleted,
          previousQuantity: deleted.quantity,
          newQuantity: 0,
          note: "Product deleted from catalog",
        });

        try {
          await createMovementRecord(movementDoc, session);
        } catch (movementError) {
          if (!session) {
            await Product.create({
              _id: deleted._id,
              name: deleted.name,
              sku: deleted.sku,
              category: deleted.category,
              quantity: deleted.quantity,
              price: deleted.price,
              createdAt: deleted.createdAt,
              updatedAt: deleted.updatedAt,
            }).catch(() => {});
          }
          throw movementError;
        }
      }

      return deleted;
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  addProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  extractProductPayload,
};

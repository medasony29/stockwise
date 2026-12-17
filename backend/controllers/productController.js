const mongoose = require("mongoose");
const Product = require("../models/Product");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateRequiredText = (value, label) => {
  if (typeof value !== "string" || value.trim().length === 0) {
    return `${label} is required and cannot be empty`;
  }
  return null;
};

const parseNonNegativeNumber = (value, label, { integerOnly = false } = {}) => {
  if (value === undefined || value === null || value === "") {
    return { error: `${label} is required` };
  }
  if (typeof value === "boolean") {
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

/**
 * Validates and allowlists product payload fields.
 * In partial mode (for updates), only fields present in body are validated.
 */
const extractProductPayload = (body, { partial = false } = {}) => {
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
    const isPresent = Object.prototype.hasOwnProperty.call(body, key);
    if (!partial || isPresent) {
      const error = validateRequiredText(body[key], label);
      if (error) {
        errors.push(error);
      } else {
        payload[key] = body[key].trim();
      }
    }
  }

  const numericFields = [
    { key: "quantity", label: "Quantity", integerOnly: true },
    { key: "price", label: "Price", integerOnly: false },
  ];

  for (const { key, label, integerOnly } of numericFields) {
    const isPresent = Object.prototype.hasOwnProperty.call(body, key);
    if (!partial || isPresent) {
      const result = parseNonNegativeNumber(body[key], label, { integerOnly });
      if (result.error) {
        errors.push(result.error);
      } else {
        payload[key] = result.value;
      }
    }
  }

  if (partial && errors.length === 0 && Object.keys(payload).length === 0) {
    errors.push("Provide at least one valid product field to update");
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

    const product = await Product.create(payload);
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

    const { payload, errors } = extractProductPayload(req.body, { partial: true });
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

    const product = await Product.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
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

    const product = await Product.findByIdAndDelete(id);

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
};

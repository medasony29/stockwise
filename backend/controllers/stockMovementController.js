const mongoose = require("mongoose");
const Product = require("../models/Product");
const StockMovement = require("../models/StockMovement");
const {
  buildMovementDocument,
  createMovementRecord,
  runWithOptionalTransaction,
} = require("../utils/stockMovementHelper");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateMovementPayload = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: ["Request body must be a JSON object"] };
  }

  const errors = [];
  const { productId, movementType, quantity, note } = body;

  if (typeof productId !== "string" || !mongoose.Types.ObjectId.isValid(productId)) {
    errors.push("A valid productId is required");
  }

  const normalizedType =
    typeof movementType === "string" ? movementType.trim().toUpperCase() : "";
  if (normalizedType !== "IN" && normalizedType !== "OUT") {
    errors.push("movementType must be IN or OUT");
  }

  if (
    quantity === undefined ||
    quantity === null ||
    (typeof quantity === "string" && quantity.trim() === "")
  ) {
    errors.push("Quantity is required");
  } else if (
    typeof quantity !== "number" &&
    (typeof quantity !== "string" ||
      !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(quantity.trim()))
  ) {
    errors.push("Quantity must be a valid number");
  } else {
    const num = Number(quantity);
    if (!Number.isFinite(num) || !Number.isInteger(num) || num <= 0) {
      errors.push("Quantity must be a positive whole number");
    }
  }

  if (note !== undefined && note !== null && typeof note !== "string") {
    errors.push("Note must be a string");
  }

  if (errors.length > 0) {
    return { errors };
  }

  const trimmedNote = typeof note === "string" ? note.trim() : "";
  if (trimmedNote.length > 240) {
    return { errors: ["Note cannot exceed 240 characters"] };
  }

  return {
    errors: [],
    payload: {
      productId,
      movementType: normalizedType,
      quantity: Number(quantity),
      note:
        trimmedNote ||
        (normalizedType === "IN" ? "Manual stock addition" : "Manual stock reduction"),
    },
  };
};

// GET /api/movements
const getStockMovements = async (req, res, next) => {
  try {
    const filter = {};
    const { type, search, limit } = req.query;

    if (typeof type === "string") {
      const normalizedType = type.trim().toUpperCase();
      if (normalizedType === "IN" || normalizedType === "OUT") {
        filter.movementType = normalizedType;
      }
    }

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ productName: regex }, { sku: regex }, { note: regex }];
    }

    let parsedLimit = 200;
    if (limit !== undefined) {
      const num = Number(limit);
      if (Number.isInteger(num) && num > 0 && num <= 500) {
        parsedLimit = num;
      }
    }

    const movements = await StockMovement.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(parsedLimit);

    return res.status(200).json(movements);
  } catch (error) {
    return next(error);
  }
};

// POST /api/movements
const recordStockMovement = async (req, res, next) => {
  try {
    const { payload, errors } = validateMovementPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const { productId, movementType, quantity, note } = payload;
    const delta = movementType === "IN" ? quantity : -quantity;

    const result = await runWithOptionalTransaction(async (session) => {
      const query =
        movementType === "OUT"
          ? { _id: productId, quantity: { $gte: quantity } }
          : { _id: productId };

      const options = session ? { new: true, session } : { new: true };
      const updatedProduct = await Product.findOneAndUpdate(
        query,
        { $inc: { quantity: delta } },
        options
      );

      if (!updatedProduct) {
        const existingQuery = Product.findById(productId);
        if (session) existingQuery.session(session);
        const existing = await existingQuery.lean();

        if (!existing) {
          const err = new Error("Product not found");
          err.statusCode = 404;
          throw err;
        }

        const err = new Error(
          `Insufficient stock for "${existing.name}". Available: ${existing.quantity} units`
        );
        err.statusCode = 400;
        throw err;
      }

      const previousQuantity = updatedProduct.quantity - delta;
      const movementDoc = buildMovementDocument({
        product: updatedProduct,
        previousQuantity,
        newQuantity: updatedProduct.quantity,
        note,
      });

      try {
        const movement = await createMovementRecord(movementDoc, session);
        return { product: updatedProduct, movement };
      } catch (movementError) {
        if (!session) {
          await Product.findByIdAndUpdate(productId, {
            $inc: { quantity: -delta },
          }).catch(() => {});
        }
        throw movementError;
      }
    });

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getStockMovements,
  recordStockMovement,
  validateMovementPayload,
};

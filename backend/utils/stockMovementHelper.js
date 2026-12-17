const mongoose = require("mongoose");
const StockMovement = require("../models/StockMovement");

const isTransactionUnsupportedError = (error) => {
  let current = error;
  for (let depth = 0; current && depth < 4; depth += 1) {
    if (current.code === 20 || current.codeName === "IllegalOperation") {
      return true;
    }
    const msg = current.message || current.errmsg || "";
    if (
      /Transaction numbers are only allowed|replica set|does not support transactions|does not support retryable writes/i.test(
        msg
      )
    ) {
      return true;
    }
    current = current.originalError || current.cause || null;
  }
  return false;
};

/**
 * Executes work inside a MongoDB transaction when supported (replica set / mongos).
 * Automatically falls back to sessionless execution (session = null) on standalone
 * MongoDB instances so callers can apply compensating rollback logic.
 */
const runWithOptionalTransaction = async (work) => {
  let session;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
    const result = await work(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    if (session) {
      await session.abortTransaction().catch(() => {});
    }

    if (isTransactionUnsupportedError(error)) {
      if (session) {
        await session.endSession().catch(() => {});
        session = null;
      }
      return work(null);
    }

    throw error;
  } finally {
    if (session) {
      await session.endSession().catch(() => {});
    }
  }
};

const buildMovementDocument = ({
  product,
  previousQuantity,
  newQuantity,
  note = "",
}) => {
  const prevQty = Number(previousQuantity);
  const nextQty = Number(newQuantity);
  const diff = nextQty - prevQty;

  if (diff === 0) {
    return null;
  }

  return {
    product: product._id || null,
    productName: product.name,
    sku: product.sku,
    movementType: diff > 0 ? "IN" : "OUT",
    quantityChange: Math.abs(diff),
    previousQuantity: prevQty,
    newQuantity: nextQty,
    note: typeof note === "string" ? note.trim() : "",
  };
};

const createMovementRecord = async (movementData, session = null) => {
  if (!movementData) return null;
  if (session) {
    const [created] = await StockMovement.create([movementData], { session });
    return created;
  }
  return StockMovement.create(movementData);
};

module.exports = {
  isTransactionUnsupportedError,
  runWithOptionalTransaction,
  buildMovementDocument,
  createMovementRecord,
};

const express = require("express");
const router = express.Router();

const {
  getStockMovements,
  recordStockMovement,
} = require("../controllers/stockMovementController");

router.get("/", getStockMovements);
router.post("/", recordStockMovement);

module.exports = router;

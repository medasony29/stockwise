const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { corsOptions } = require("./config/corsOptions");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const stockMovementRoutes = require("./routes/stockMovementRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(cors(corsOptions));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("StockWise API is running!");
});

app.use("/api/products", productRoutes);
app.use("/api/movements", stockMovementRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`StockWise server running on port ${PORT}`);
  });
};

startServer();

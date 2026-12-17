const notFound = (req, res, next) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON payload in request body",
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: "A product with this SKU already exists",
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      message: "Invalid product ID",
    });
  }

  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      message: errors[0] || "Validation failed",
      errors,
    });
  }

  const statusCode =
    Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : 500;

  if (statusCode >= 500) {
    console.error("Unhandled server error:", err);
    return res.status(statusCode).json({
      message: "Internal server error",
    });
  }

  return res.status(statusCode).json({
    message: err.message || "Internal server error",
  });
};

module.exports = {
  notFound,
  errorHandler,
};

const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err);
  if (res.headersSent) return next(err);

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "Duplicate value already exists" });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(err.errors || {}).map((item) => item.message)
    });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid identifier" });
  }

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  res.status(status).json({
    success: false,
    message: status === 500 ? "Internal server error" : err.message
  });
};
module.exports = errorHandler;

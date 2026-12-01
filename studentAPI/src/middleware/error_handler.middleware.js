const error_handler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", "),
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}`,
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
    });
  }

  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message: "Invalid multipart upload",
    });
  }

  if (err.name === "TimeoutError") {
    return res.status(504).json({
      success: false,
      message: "Image upload timed out. Try a smaller image.",
    });
  }

  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "internal server error." : err.message,
  });
};

module.exports = { error_handler };

function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

// Express knows this is an error handler because it has 4 arguments
function errorHandler(err, req, res, next) {
  const isUploadError =
    err.name === "MulterError" || (err.message || "").indexOf("Only PDF") === 0;
  const status = isUploadError ? 400 : err.status || 500;
  res.status(status).json({ message: err.message || "Server error" });
}

module.exports = { notFound, errorHandler };

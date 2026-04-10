function errorHandler(err, req, res, _next) {
  console.error(err.stack || err);

  if (err.code === "P2002") {
    const field = err.meta?.target?.[0] || "field";
    return res.status(409).json({ error: `A record with that ${field} already exists` });
  }

  if (err.code === "P2025") {
    return res.status(404).json({ error: "Record not found" });
  }

  const status = err.status || 500;
  const message = err.status ? err.message : "Internal server error";
  res.status(status).json({ error: message });
}

module.exports = errorHandler;

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// ─── Middleware ──────────────────────────────────────────
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
  : ["http://localhost:3000", "http://localhost:5173"];
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json({ limit: "10mb" }));

// ─── Health check ───────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Routes ─────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/memories", require("./routes/memories"));
app.use("/api/api-keys", require("./routes/apiKeys"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/plans", require("./routes/plans"));
app.use("/api/content", require("./routes/content"));
app.use("/api/docs", require("./routes/docs"));
app.use("/api/settings", require("./routes/settings"));
app.use("/api/onboarding", require("./routes/onboarding"));
app.use("/api/admin", require("./routes/admin"));

// ─── 404 ────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// ─── Error handler ──────────────────────────────────────
app.use(errorHandler);

// ─── Start ──────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`MemoryOS API running on http://localhost:${PORT}`);
});

module.exports = app;

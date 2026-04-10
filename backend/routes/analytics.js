const router = require("express").Router();
const { query } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const prisma = require("../lib/prisma");

router.use(authenticate);

// ─── GET /api/analytics/overview ────────────────────────
router.get("/overview", async (req, res, next) => {
  try {
    const [totalProjects, totalMemories, totalApiCalls, recentUsage] = await Promise.all([
      prisma.project.count({ where: { userId: req.userId } }),
      prisma.memory.count({
        where: { project: { userId: req.userId } },
      }),
      prisma.usageRecord.count({
        where: { userId: req.userId, type: "API_CALL" },
      }),
      prisma.usageRecord.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    res.json({ totalProjects, totalMemories, totalApiCalls, recentUsage });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/analytics/usage ───────────────────────────
router.get(
  "/usage",
  [
    query("from").optional().isISO8601(),
    query("to").optional().isISO8601(),
    query("type").optional().isIn(["API_CALL", "MEMORY_STORED", "MEMORY_RETRIEVED", "MEMORY_COMPRESSED", "STORAGE_BYTES"]),
    query("projectId").optional().isUUID(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { from, to, type, projectId, page = 1, limit = 50 } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const where = { userId: req.userId };
      if (type) where.type = type;
      if (projectId) where.projectId = projectId;
      if (from || to) {
        where.createdAt = {};
        if (from) where.createdAt.gte = new Date(from);
        if (to) where.createdAt.lte = new Date(to);
      }

      const [records, total] = await Promise.all([
        prisma.usageRecord.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: "desc" },
        }),
        prisma.usageRecord.count({ where }),
      ]);

      res.json({ data: records, total, page: Number(page), limit: Number(limit) });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /api/analytics/usage/summary ───────────────────
router.get("/usage/summary", async (req, res, next) => {
  try {
    const summary = await prisma.usageRecord.groupBy({
      by: ["type"],
      where: { userId: req.userId },
      _sum: { count: true },
      _count: true,
    });

    res.json(
      summary.map((s) => ({
        type: s.type,
        totalCount: s._sum.count || 0,
        records: s._count,
      }))
    );
  } catch (err) {
    next(err);
  }
});

module.exports = router;

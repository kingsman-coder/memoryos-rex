const router = require("express").Router();
const { param, query } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate, requireAdmin } = require("../middleware/auth");
const prisma = require("../lib/prisma");

router.use(authenticate, requireAdmin);

// ─── GET /api/admin/stats ───────────────────────────────
router.get("/stats", async (_req, res, next) => {
  try {
    const [totalUsers, totalProjects, totalMemories, totalApiCalls] = await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.memory.count(),
      prisma.usageRecord.count({ where: { type: "API_CALL" } }),
    ]);

    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    res.json({ totalUsers, totalProjects, totalMemories, totalApiCalls, recentUsers });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/admin/users ───────────────────────────────
router.get("/users", async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { projects: true, apiKeys: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({ data: users, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/admin/users/:id ───────────────────────────
router.get(
  "/users/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.params.id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatar: true,
          onboardingCompleted: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { projects: true, memories: false, apiKeys: true, usageRecords: true } },
        },
      });
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/admin/users/:id ───────────────────────────
router.put(
  "/users/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const { role, name, email } = req.body;
      const user = await prisma.user.update({
        where: { id: req.params.id },
        data: {
          ...(role && { role }),
          ...(name && { name }),
          ...(email && { email }),
        },
        select: { id: true, email: true, name: true, role: true, updatedAt: true },
      });
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/admin/users/:id ────────────────────────
router.delete(
  "/users/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      await prisma.user.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

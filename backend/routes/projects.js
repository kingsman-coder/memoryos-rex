const router = require("express").Router();
const { body, param, query } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const prisma = require("../lib/prisma");

router.use(authenticate);

// ─── GET /api/projects ──────────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = { userId: req.userId };

    if (status) where.status = status;
    if (search) where.name = { contains: search, mode: "insensitive" };

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { updatedAt: "desc" },
        include: { _count: { select: { memories: true } } },
      }),
      prisma.project.count({ where }),
    ]);

    res.json({ data: projects, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/projects/:id ──────────────────────────────
router.get(
  "/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const project = await prisma.project.findFirst({
        where: { id: req.params.id, userId: req.userId },
        include: {
          _count: { select: { memories: true } },
          memories: { take: 10, orderBy: { createdAt: "desc" } },
        },
      });
      if (!project) return res.status(404).json({ error: "Project not found" });
      res.json(project);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /api/projects ─────────────────────────────────
router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("description").optional().trim(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const project = await prisma.project.create({
        data: {
          name: req.body.name,
          description: req.body.description,
          userId: req.userId,
        },
      });
      res.status(201).json(project);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/projects/:id ──────────────────────────────
router.put(
  "/:id",
  [
    param("id").isUUID(),
    body("name").optional().trim().notEmpty(),
    body("description").optional().trim(),
    body("status").optional().isIn(["ACTIVE", "ARCHIVED", "PAUSED"]),
  ],
  validate,
  async (req, res, next) => {
    try {
      const existing = await prisma.project.findFirst({
        where: { id: req.params.id, userId: req.userId },
      });
      if (!existing) return res.status(404).json({ error: "Project not found" });

      const project = await prisma.project.update({
        where: { id: req.params.id },
        data: {
          ...(req.body.name && { name: req.body.name }),
          ...(req.body.description !== undefined && { description: req.body.description }),
          ...(req.body.status && { status: req.body.status }),
        },
      });
      res.json(project);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/projects/:id ───────────────────────────
router.delete(
  "/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const existing = await prisma.project.findFirst({
        where: { id: req.params.id, userId: req.userId },
      });
      if (!existing) return res.status(404).json({ error: "Project not found" });

      await prisma.project.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

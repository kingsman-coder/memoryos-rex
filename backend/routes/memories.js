const router = require("express").Router();
const { body, param, query } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const prisma = require("../lib/prisma");

router.use(authenticate);

// Helper: verify user owns the project
async function verifyProjectOwnership(userId, projectId) {
  return prisma.project.findFirst({ where: { id: projectId, userId } });
}

// ─── GET /api/memories?projectId=...  ───────────────────
router.get("/", async (req, res, next) => {
  try {
    const { projectId, type, search, tags, page = 1, limit = 20 } = req.query;

    if (!projectId) return res.status(400).json({ error: "projectId is required" });
    if (!(await verifyProjectOwnership(req.userId, projectId))) {
      return res.status(404).json({ error: "Project not found" });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const where = { projectId };
    if (type) where.type = type;
    if (search) where.content = { contains: search, mode: "insensitive" };
    if (tags) where.tags = { hasSome: tags.split(",") };

    const [memories, total] = await Promise.all([
      prisma.memory.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: "desc" },
      }),
      prisma.memory.count({ where }),
    ]);

    res.json({ data: memories, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/memories/:id ──────────────────────────────
router.get(
  "/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const memory = await prisma.memory.findUnique({
        where: { id: req.params.id },
        include: { project: { select: { id: true, userId: true } } },
      });
      if (!memory || memory.project.userId !== req.userId) {
        return res.status(404).json({ error: "Memory not found" });
      }
      res.json(memory);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /api/memories ─────────────────────────────────
router.post(
  "/",
  [
    body("projectId").isUUID().withMessage("Valid projectId required"),
    body("content").notEmpty().withMessage("Content is required"),
    body("type").optional().isIn(["TEXT", "CONVERSATION", "DOCUMENT", "CODE", "IMAGE", "EMBEDDING"]),
    body("tags").optional().isArray(),
    body("metadata").optional().isObject(),
  ],
  validate,
  async (req, res, next) => {
    try {
      if (!(await verifyProjectOwnership(req.userId, req.body.projectId))) {
        return res.status(404).json({ error: "Project not found" });
      }

      const memory = await prisma.memory.create({
        data: {
          content: req.body.content,
          type: req.body.type || "TEXT",
          tags: req.body.tags || [],
          metadata: req.body.metadata,
          projectId: req.body.projectId,
        },
      });

      // Track usage
      await prisma.usageRecord.create({
        data: { type: "MEMORY_STORED", userId: req.userId, projectId: req.body.projectId },
      });

      res.status(201).json(memory);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/memories/:id ──────────────────────────────
router.put(
  "/:id",
  [
    param("id").isUUID(),
    body("content").optional().notEmpty(),
    body("type").optional().isIn(["TEXT", "CONVERSATION", "DOCUMENT", "CODE", "IMAGE", "EMBEDDING"]),
    body("tags").optional().isArray(),
    body("metadata").optional().isObject(),
    body("compressed").optional().isBoolean(),
    body("compressedContent").optional(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const existing = await prisma.memory.findUnique({
        where: { id: req.params.id },
        include: { project: { select: { userId: true } } },
      });
      if (!existing || existing.project.userId !== req.userId) {
        return res.status(404).json({ error: "Memory not found" });
      }

      const { projectId, ...updateData } = req.body;
      const memory = await prisma.memory.update({
        where: { id: req.params.id },
        data: updateData,
      });
      res.json(memory);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/memories/:id ───────────────────────────
router.delete(
  "/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const existing = await prisma.memory.findUnique({
        where: { id: req.params.id },
        include: { project: { select: { userId: true } } },
      });
      if (!existing || existing.project.userId !== req.userId) {
        return res.status(404).json({ error: "Memory not found" });
      }

      await prisma.memory.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

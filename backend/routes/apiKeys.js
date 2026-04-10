const router = require("express").Router();
const crypto = require("crypto");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const prisma = require("../lib/prisma");

router.use(authenticate);

// ─── GET /api/api-keys ──────────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    const keys = await prisma.apiKey.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        prefix: true,
        lastUsedAt: true,
        expiresAt: true,
        active: true,
        createdAt: true,
      },
    });
    res.json(keys);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/api-keys ─────────────────────────────────
router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("expiresAt").optional().isISO8601(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const rawKey = `mos_${crypto.randomBytes(32).toString("hex")}`;
      const prefix = rawKey.slice(0, 12);

      const apiKey = await prisma.apiKey.create({
        data: {
          name: req.body.name,
          key: rawKey,
          prefix,
          expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null,
          userId: req.userId,
        },
      });

      // Return the full key only on creation
      res.status(201).json({
        id: apiKey.id,
        name: apiKey.name,
        key: rawKey,
        prefix: apiKey.prefix,
        expiresAt: apiKey.expiresAt,
        createdAt: apiKey.createdAt,
      });
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/api-keys/:id ──────────────────────────────
router.put(
  "/:id",
  [
    param("id").isUUID(),
    body("name").optional().trim().notEmpty(),
    body("active").optional().isBoolean(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const existing = await prisma.apiKey.findFirst({
        where: { id: req.params.id, userId: req.userId },
      });
      if (!existing) return res.status(404).json({ error: "API key not found" });

      const key = await prisma.apiKey.update({
        where: { id: req.params.id },
        data: {
          ...(req.body.name && { name: req.body.name }),
          ...(req.body.active !== undefined && { active: req.body.active }),
        },
        select: {
          id: true,
          name: true,
          prefix: true,
          lastUsedAt: true,
          expiresAt: true,
          active: true,
          createdAt: true,
        },
      });
      res.json(key);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/api-keys/:id ───────────────────────────
router.delete(
  "/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const existing = await prisma.apiKey.findFirst({
        where: { id: req.params.id, userId: req.userId },
      });
      if (!existing) return res.status(404).json({ error: "API key not found" });

      await prisma.apiKey.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

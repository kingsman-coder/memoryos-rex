const router = require("express").Router();
const { body, param, query } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate, requireAdmin } = require("../middleware/auth");
const prisma = require("../lib/prisma");

// ─── GET /api/content?page=landing (public) ─────────────
router.get("/", async (req, res, next) => {
  try {
    const { page, section } = req.query;
    const where = { published: true };
    if (page) where.page = page;
    if (section) where.section = section;

    const blocks = await prisma.contentBlock.findMany({
      where,
      orderBy: { sortOrder: "asc" },
    });
    res.json(blocks);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/content/:id (public) ──────────────────────
router.get(
  "/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const block = await prisma.contentBlock.findUnique({ where: { id: req.params.id } });
      if (!block) return res.status(404).json({ error: "Content block not found" });
      res.json(block);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /api/content (admin) ──────────────────────────
router.post(
  "/",
  authenticate,
  requireAdmin,
  [
    body("page").trim().notEmpty().withMessage("Page is required"),
    body("section").trim().notEmpty().withMessage("Section is required"),
    body("title").optional().trim(),
    body("body").optional().trim(),
    body("metadata").optional().isObject(),
    body("sortOrder").optional().isInt(),
    body("published").optional().isBoolean(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const block = await prisma.contentBlock.create({ data: req.body });
      res.status(201).json(block);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/content/:id (admin) ───────────────────────
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const block = await prisma.contentBlock.update({
        where: { id: req.params.id },
        data: req.body,
      });
      res.json(block);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/content/:id (admin) ────────────────────
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      await prisma.contentBlock.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

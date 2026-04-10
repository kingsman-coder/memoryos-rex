const router = require("express").Router();
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate, requireAdmin } = require("../middleware/auth");
const prisma = require("../lib/prisma");

// ─── GET /api/docs (public) ─────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const where = { published: true };
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { content: { contains: search, mode: "insensitive" } },
      ];
    }

    const articles = await prisma.docArticle.findMany({
      where,
      orderBy: { sortOrder: "asc" },
      select: { id: true, title: true, slug: true, category: true, tags: true, createdAt: true, updatedAt: true },
    });
    res.json(articles);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/docs/:slug (public) ───────────────────────
router.get("/:slug", async (req, res, next) => {
  try {
    const article = await prisma.docArticle.findUnique({
      where: { slug: req.params.slug },
    });
    if (!article || !article.published) {
      return res.status(404).json({ error: "Article not found" });
    }
    res.json(article);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/docs (admin) ─────────────────────────────
router.post(
  "/",
  authenticate,
  requireAdmin,
  [
    body("title").trim().notEmpty(),
    body("slug").trim().notEmpty(),
    body("content").notEmpty(),
    body("category").trim().notEmpty(),
    body("tags").optional().isArray(),
    body("sortOrder").optional().isInt(),
    body("published").optional().isBoolean(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const article = await prisma.docArticle.create({ data: req.body });
      res.status(201).json(article);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/docs/:id (admin) ──────────────────────────
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const article = await prisma.docArticle.update({
        where: { id: req.params.id },
        data: req.body,
      });
      res.json(article);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/docs/:id (admin) ───────────────────────
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      await prisma.docArticle.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

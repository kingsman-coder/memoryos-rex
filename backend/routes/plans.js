const router = require("express").Router();
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate, requireAdmin } = require("../middleware/auth");
const prisma = require("../lib/prisma");

// ─── GET /api/plans (public) ────────────────────────────
router.get("/", async (_req, res, next) => {
  try {
    const plans = await prisma.plan.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json(plans);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/plans/:id (public) ────────────────────────
router.get(
  "/:id",
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const plan = await prisma.plan.findUnique({ where: { id: req.params.id } });
      if (!plan) return res.status(404).json({ error: "Plan not found" });
      res.json(plan);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /api/plans (admin) ────────────────────────────
router.post(
  "/",
  authenticate,
  requireAdmin,
  [
    body("name").trim().notEmpty(),
    body("slug").trim().notEmpty(),
    body("price").isDecimal(),
    body("interval").optional().isIn(["MONTHLY", "YEARLY", "ONE_TIME"]),
    body("features").isObject(),
    body("limits").isObject(),
    body("description").optional().trim(),
    body("sortOrder").optional().isInt(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const plan = await prisma.plan.create({ data: req.body });
      res.status(201).json(plan);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/plans/:id (admin) ─────────────────────────
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      const plan = await prisma.plan.update({
        where: { id: req.params.id },
        data: req.body,
      });
      res.json(plan);
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /api/plans/:id (admin) ──────────────────────
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  [param("id").isUUID()],
  validate,
  async (req, res, next) => {
    try {
      await prisma.plan.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

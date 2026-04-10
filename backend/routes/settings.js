const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const prisma = require("../lib/prisma");

router.use(authenticate);

// ─── GET /api/settings ──────────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    let settings = await prisma.userSettings.findUnique({
      where: { userId: req.userId },
    });
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: { userId: req.userId },
      });
    }
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

// ─── PUT /api/settings ──────────────────────────────────
router.put(
  "/",
  [
    body("theme").optional().isIn(["light", "dark", "system"]),
    body("notifications").optional().isObject(),
    body("timezone").optional().trim().notEmpty(),
    body("language").optional().trim().notEmpty(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const settings = await prisma.userSettings.upsert({
        where: { userId: req.userId },
        create: { userId: req.userId, ...req.body },
        update: req.body,
      });
      res.json(settings);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/settings/profile ──────────────────────────
router.put(
  "/profile",
  [
    body("name").optional().trim().notEmpty(),
    body("avatar").optional().trim(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const user = await prisma.user.update({
        where: { id: req.userId },
        data: req.body,
        select: { id: true, email: true, name: true, avatar: true, role: true, createdAt: true, updatedAt: true },
      });
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

// ─── PUT /api/settings/password ─────────────────────────
router.put(
  "/password",
  [
    body("currentPassword").notEmpty().withMessage("Current password is required"),
    body("newPassword").isLength({ min: 8 }).withMessage("New password must be at least 8 characters"),
  ],
  validate,
  async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.userId } });
      const valid = await bcrypt.compare(req.body.currentPassword, user.password);
      if (!valid) return res.status(400).json({ error: "Current password is incorrect" });

      const hashed = await bcrypt.hash(req.body.newPassword, 12);
      await prisma.user.update({
        where: { id: req.userId },
        data: { password: hashed },
      });
      res.json({ message: "Password updated" });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;

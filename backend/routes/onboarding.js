const router = require("express").Router();
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const prisma = require("../lib/prisma");

router.use(authenticate);

// ─── GET /api/onboarding ────────────────────────────────
router.get("/", async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { onboardingStep: true, onboardingCompleted: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// ─── PUT /api/onboarding ────────────────────────────────
router.put(
  "/",
  [
    body("step").optional().isInt({ min: 0 }),
    body("completed").optional().isBoolean(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const data = {};
      if (req.body.step !== undefined) data.onboardingStep = req.body.step;
      if (req.body.completed !== undefined) data.onboardingCompleted = req.body.completed;

      const user = await prisma.user.update({
        where: { id: req.userId },
        data,
        select: { onboardingStep: true, onboardingCompleted: true },
      });
      res.json(user);
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /api/onboarding/complete ──────────────────────
router.post("/complete", async (req, res, next) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.userId },
      data: { onboardingCompleted: true },
      select: { onboardingStep: true, onboardingCompleted: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

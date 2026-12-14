const { Router } = require("express");
const controller = require("../controllers/auth.controller");
const requireAuth = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const {
  registerSchema,
  loginSchema,
  updateProfileSchema,
} = require("../utils/schemas");

const router = Router();

router.post("/register", validate(registerSchema), controller.register);
router.post("/login", validate(loginSchema), controller.login);
router.get("/me", requireAuth, controller.me);
router.patch(
  "/me",
  requireAuth,
  validate(updateProfileSchema),
  controller.updateProfile,
);

module.exports = router;

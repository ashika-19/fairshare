const { Router } = require("express");
const controller = require("../controllers/balance.controller");
const requireAuth = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { settlementSchema } = require("../utils/schemas");

const router = Router({ mergeParams: true });

router.get("/balances", requireAuth, controller.balances);
router.get("/settlements", requireAuth, controller.settlements);
router.post(
  "/settlements",
  requireAuth,
  validate(settlementSchema),
  controller.settle,
);
router.get("/export", requireAuth, controller.exportCsv);

module.exports = router;

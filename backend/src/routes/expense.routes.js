const { Router } = require("express");
const controller = require("../controllers/expense.controller");
const requireAuth = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { expenseSchema } = require("../utils/schemas");

// mergeParams lets this router read :groupId from the parent path
const router = Router({ mergeParams: true });

router.use(requireAuth);

router.get("/", controller.list);
router.post("/", validate(expenseSchema), controller.create);
router.put("/:expenseId", validate(expenseSchema), controller.update);
router.delete("/:expenseId", controller.remove);

module.exports = router;

const { Router } = require("express");
const controller = require("../controllers/group.controller");
const requireAuth = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { createGroupSchema, joinGroupSchema } = require("../utils/schemas");

const router = Router();

router.use(requireAuth);

router.get("/", controller.list);
router.post("/", validate(createGroupSchema), controller.create);
router.post("/join", validate(joinGroupSchema), controller.join);
router.get("/:groupId", controller.getOne);
router.get("/:groupId/activity", controller.activity);

module.exports = router;

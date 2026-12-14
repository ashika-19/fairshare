const { Router } = require("express");
const { z } = require("zod");
const prisma = require("../config/prisma");
const requireAuth = require("../middleware/auth");
const { validate, parseId } = require("../middleware/validate");
const asyncHandler = require("../utils/asyncHandler");
const { emitToGroup } = require("../utils/socket");
const { assertMember } = require("../services/group.service");

const router = Router({ mergeParams: true });
const schema = z.object({
  budgetPaise: z.number().int().min(0).max(1_000_000_000),
});

router.patch(
  "/",
  requireAuth,
  validate(schema),
  asyncHandler(async (req, res) => {
    const groupId = parseId(req.params.groupId);
    await assertMember(groupId, req.user.id);
    await prisma.group.update({
      where: { id: groupId },
      data: { budgetPaise: req.body.budgetPaise || null },
    });
    emitToGroup(groupId, {
      actorId: req.user.id,
      message: `${req.user.name} updated the budget`,
    });
    res.status(204).end();
  }),
);

module.exports = router;

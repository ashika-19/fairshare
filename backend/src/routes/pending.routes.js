const { Router } = require("express");
const prisma = require("../config/prisma");
const requireAuth = require("../middleware/auth");
const { parseId } = require("../middleware/validate");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { emitToGroup } = require("../utils/socket");
const { assertMember } = require("../services/group.service");
const { logActivity } = require("../services/activity.service");

const router = Router({ mergeParams: true });

const respond = (accept) =>
  asyncHandler(async (req, res) => {
    const groupId = parseId(req.params.groupId);
    const id = parseId(req.params.id);
    await assertMember(groupId, req.user.id);

    const item = await prisma.settlement.findFirst({
      where: { id, groupId, confirmed: false },
    });
    if (!item) throw new ApiError(404, "This payment is no longer pending");
    const allowed = accept ? [item.toUserId] : [item.toUserId, item.fromUserId];
    if (!allowed.includes(req.user.id))
      throw new ApiError(403, "Only the receiver can confirm this");

    if (accept)
      await prisma.settlement.update({
        where: { id },
        data: { confirmed: true },
      });
    else await prisma.settlement.delete({ where: { id } });

    const message = `${req.user.name} ${accept ? "confirmed" : "rejected"} a payment`;
    await logActivity(prisma, {
      groupId,
      userId: req.user.id,
      action: "SETTLEMENT",
      message,
    });
    emitToGroup(groupId, { actorId: req.user.id, message });
    res.status(204).end();
  });

router.patch("/:id", requireAuth, respond(true));
router.delete("/:id", requireAuth, respond(false));

module.exports = router;

const prisma = require("../config/prisma");

/** Pass a transaction client as db so the log is saved together with the change. */
const logActivity = (db, { groupId, userId, action, message }) =>
  db.activity.create({
    data: { groupId, userId, action, message: message.slice(0, 255) },
  });

const listActivity = (groupId) =>
  prisma.activity.findMany({
    where: { groupId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 100,
    include: { user: { select: { id: true, name: true } } },
  });

module.exports = { logActivity, listActivity };

const prisma = require("../config/prisma");
const ApiError = require("../utils/ApiError");
const { generateJoinCode } = require("../utils/joinCode");
const { emitToGroup } = require("../utils/socket");
const { logActivity } = require("./activity.service");

const memberInclude = {
  members: {
    orderBy: { joinedAt: "asc" },
    include: { user: { select: { id: true, name: true, upiId: true } } },
  },
};

const formatGroup = ({ members, ...group }) => ({
  ...group,
  members: members.map((m) => m.user),
});

/** Throws 404 (not 403) so outsiders cannot find out which groups exist. */
const assertMember = async (groupId, userId) => {
  const member = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
  });
  if (!member) throw new ApiError(404, "Group not found");
};

const listGroups = async (userId) => {
  const groups = await prisma.group.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "desc" },
    include: memberInclude,
  });
  return groups.map(formatGroup);
};

const getGroup = async (groupId, userId) => {
  await assertMember(groupId, userId);
  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: memberInclude,
  });
  return formatGroup(group);
};

const createGroup = async (user, { name, type }) => {
  // Retry in the rare case that the random join code is already taken
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const group = await prisma.$transaction(async (tx) => {
        const created = await tx.group.create({
          data: {
            name,
            type,
            joinCode: generateJoinCode(),
            createdById: user.id,
            members: { create: { userId: user.id } },
          },
          include: memberInclude,
        });
        await logActivity(tx, {
          groupId: created.id,
          userId: user.id,
          action: "GROUP_CREATED",
          message: `${user.name} created the group`,
        });
        return created;
      });
      return formatGroup(group);
    } catch (error) {
      if (error.code !== "P2002") throw error;
    }
  }
  throw new ApiError(500, "Could not generate a join code");
};

const joinGroup = async (user, joinCode) => {
  const group = await prisma.group.findUnique({ where: { joinCode } });
  if (!group) throw new ApiError(404, "No group found with that code");

  const existing = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: group.id, userId: user.id } },
  });
  if (existing) throw new ApiError(409, "You are already in this group");

  const message = `${user.name} joined the group`;

  await prisma.$transaction(async (tx) => {
    await tx.groupMember.create({
      data: { groupId: group.id, userId: user.id },
    });
    await logActivity(tx, {
      groupId: group.id,
      userId: user.id,
      action: "MEMBER_JOINED",
      message,
    });
  });

  emitToGroup(group.id, { actorId: user.id, message });
  return getGroup(group.id, user.id);
};

module.exports = { assertMember, listGroups, getGroup, createGroup, joinGroup };

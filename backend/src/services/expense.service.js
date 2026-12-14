const prisma = require("../config/prisma");
const ApiError = require("../utils/ApiError");
const { calculateSplits } = require("../utils/splitCalculator");
const { formatRupees } = require("../utils/money");
const { emitToGroup } = require("../utils/socket");
const { assertMember } = require("./group.service");
const { logActivity } = require("./activity.service");

const expenseInclude = {
  paidBy: { select: { id: true, name: true } },
  splits: {
    orderBy: { id: "asc" },
    include: { user: { select: { id: true, name: true } } },
  },
};

const assertAllMembers = async (groupId, userIds) => {
  const unique = [...new Set(userIds)];
  const count = await prisma.groupMember.count({
    where: { groupId, userId: { in: unique } },
  });
  if (count !== unique.length) {
    throw new ApiError(
      400,
      "Everyone in an expense must be a member of the group",
    );
  }
};

const findExpense = async (groupId, expenseId) => {
  const expense = await prisma.expense.findFirst({
    where: { id: expenseId, groupId },
  });
  if (!expense) throw new ApiError(404, "Expense not found");
  return expense;
};

/** Validates the input and returns the expense columns plus the split rows. */
const prepare = async (groupId, data) => {
  const { participants, ...fields } = data;
  await assertAllMembers(groupId, [
    fields.paidById,
    ...participants.map((p) => p.userId),
  ]);
  const splits = calculateSplits({
    amountPaise: fields.amountPaise,
    splitType: fields.splitType,
    participants,
  });
  return { fields, splits };
};

const listExpenses = async (groupId, userId) => {
  await assertMember(groupId, userId);
  return prisma.expense.findMany({
    where: { groupId },
    orderBy: [{ date: "desc" }, { id: "desc" }],
    include: expenseInclude,
  });
};

const createExpense = async (groupId, user, data) => {
  await assertMember(groupId, user.id);
  const { fields, splits } = await prepare(groupId, data);
  const message = `${user.name} added "${fields.description}" (${formatRupees(fields.amountPaise)})`;

  const expense = await prisma.$transaction(async (tx) => {
    const created = await tx.expense.create({
      data: {
        ...fields,
        groupId,
        createdById: user.id,
        splits: { create: splits },
      },
      include: expenseInclude,
    });
    await logActivity(tx, {
      groupId,
      userId: user.id,
      action: "EXPENSE_ADDED",
      message,
    });
    return created;
  });

  emitToGroup(groupId, { actorId: user.id, message });
  return expense;
};

const updateExpense = async (groupId, expenseId, user, data) => {
  await assertMember(groupId, user.id);
  const before = await findExpense(groupId, expenseId);
  const { fields, splits } = await prepare(groupId, data);

  const amountChange =
    before.amountPaise === fields.amountPaise
      ? ""
      : ` (${formatRupees(before.amountPaise)} to ${formatRupees(fields.amountPaise)})`;
  const message = `${user.name} edited "${fields.description}"${amountChange}`;

  const expense = await prisma.$transaction(async (tx) => {
    await tx.expenseSplit.deleteMany({ where: { expenseId } });
    const updated = await tx.expense.update({
      where: { id: expenseId },
      data: { ...fields, splits: { create: splits } },
      include: expenseInclude,
    });
    await logActivity(tx, {
      groupId,
      userId: user.id,
      action: "EXPENSE_EDITED",
      message,
    });
    return updated;
  });

  emitToGroup(groupId, { actorId: user.id, message });
  return expense;
};

const deleteExpense = async (groupId, expenseId, user) => {
  await assertMember(groupId, user.id);
  const expense = await findExpense(groupId, expenseId);
  const message = `${user.name} deleted "${expense.description}" (${formatRupees(expense.amountPaise)})`;

  await prisma.$transaction(async (tx) => {
    await tx.expense.delete({ where: { id: expenseId } });
    await logActivity(tx, {
      groupId,
      userId: user.id,
      action: "EXPENSE_DELETED",
      message,
    });
  });

  emitToGroup(groupId, { actorId: user.id, message });
};

module.exports = { listExpenses, createExpense, updateExpense, deleteExpense };

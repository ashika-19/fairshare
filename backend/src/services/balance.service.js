const prisma = require("../config/prisma");
const ApiError = require("../utils/ApiError");
const { formatRupees } = require("../utils/money");
const { simplifyDebts } = require("../utils/simplifyDebts");
const { toCsv } = require("../utils/csv");
const { emitToGroup } = require("../utils/socket");
const { assertMember } = require("./group.service");
const { logActivity } = require("./activity.service");

const person = { select: { id: true, name: true } };

const loadLedger = async (db, groupId) => {
  const members = await db.groupMember.findMany({
    where: { groupId },
    orderBy: { joinedAt: "asc" },
    include: { user: { select: { id: true, name: true, upiId: true } } },
  });
  const expenses = await db.expense.findMany({
    where: { groupId },
    orderBy: [{ date: "asc" }, { id: "asc" }],
    include: { paidBy: person, splits: { include: { user: person } } },
  });
  // Only confirmed payments change balances
  const settlements = await db.settlement.findMany({
    where: { groupId, confirmed: true },
    orderBy: { createdAt: "asc" },
    include: { fromUser: person, toUser: person },
  });
  return { members: members.map((m) => m.user), expenses, settlements };
};

const computeNet = ({ members, expenses, settlements }) => {
  const net = new Map(members.map((m) => [m.id, 0]));
  const add = (userId, paise) =>
    net.set(userId, (net.get(userId) || 0) + paise);

  expenses.forEach((expense) => {
    add(expense.paidById, expense.amountPaise);
    expense.splits.forEach((split) => add(split.userId, -split.sharePaise));
  });
  settlements.forEach((s) => {
    add(s.fromUserId, s.amountPaise);
    add(s.toUserId, -s.amountPaise);
  });
  return net;
};

const computeDirectDebts = ({ expenses, settlements }) => {
  const pairs = new Map();
  const addDebt = (from, to, paise) => {
    if (from === to) return;
    const [low, high] = from < to ? [from, to] : [to, from];
    const key = `${low}:${high}`;
    pairs.set(key, (pairs.get(key) || 0) + (from === low ? paise : -paise));
  };

  expenses.forEach((e) =>
    e.splits.forEach((s) => addDebt(s.userId, e.paidById, s.sharePaise)),
  );
  settlements.forEach((s) => addDebt(s.toUserId, s.fromUserId, s.amountPaise));

  return [...pairs]
    .filter(([, paise]) => paise !== 0)
    .map(([key, paise]) => {
      const [low, high] = key.split(":").map(Number);
      return paise > 0
        ? { fromUserId: low, toUserId: high, amountPaise: paise }
        : { fromUserId: high, toUserId: low, amountPaise: -paise };
    });
};

const getBalances = async (groupId, userId) => {
  await assertMember(groupId, userId);
  const ledger = await loadLedger(prisma, groupId);
  const net = computeNet(ledger);
  const balances = ledger.members.map((m) => ({
    userId: m.id,
    name: m.name,
    upiId: m.upiId,
    balancePaise: net.get(m.id),
  }));
  const after = simplifyDebts(balances);
  const before = after.length === 0 ? [] : computeDirectDebts(ledger);
  return { balances, before, after };
};

const listSettlements = async (groupId, userId) => {
  await assertMember(groupId, userId);
  return prisma.settlement.findMany({
    where: { groupId },
    orderBy: { createdAt: "desc" },
    include: { fromUser: person, toUser: person },
  });
};

const createSettlement = async (groupId, user, data) => {
  await assertMember(groupId, user.id);
  const { fromUserId, toUserId, amountPaise, method } = data;

  if (fromUserId === toUserId)
    throw new ApiError(400, "Pick two different people");
  if (user.id !== fromUserId && user.id !== toUserId) {
    throw new ApiError(
      403,
      "You can only record payments that you made or received",
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM \`Group\` WHERE id = ${groupId} FOR UPDATE`;

    const pending = await tx.settlement.findFirst({
      where: { groupId, fromUserId, toUserId, confirmed: false },
    });
    if (pending)
      throw new ApiError(409, "A payment is already waiting for confirmation");

    const net = computeNet(await loadLedger(tx, groupId));
    const limit = Math.max(
      0,
      Math.min(-(net.get(fromUserId) ?? 0), net.get(toUserId) ?? 0),
    );
    if (amountPaise > limit) {
      throw new ApiError(
        400,
        `The most that can be settled here is ${formatRupees(limit)}`,
      );
    }

    const confirmed = user.id === toUserId;
    const settlement = await tx.settlement.create({
      data: { groupId, fromUserId, toUserId, amountPaise, method, confirmed },
      include: { fromUser: person, toUser: person },
    });
    const message = `${settlement.fromUser.name} paid ${settlement.toUser.name} ${formatRupees(amountPaise)}${confirmed ? "" : " (waiting for confirmation)"}`;
    await logActivity(tx, {
      groupId,
      userId: user.id,
      action: "SETTLEMENT",
      message,
    });
    return { settlement, message };
  });

  emitToGroup(groupId, { actorId: user.id, message: result.message });
  return result.settlement;
};

const exportGroupCsv = async (groupId, userId) => {
  await assertMember(groupId, userId);
  const { expenses, settlements } = await loadLedger(prisma, groupId);
  const rupees = (paise) => (paise / 100).toFixed(2);
  const day = (date) => date.toISOString().slice(0, 10);

  return toCsv([
    [
      "Date",
      "Type",
      "Description",
      "Category",
      "Paid by",
      "Amount (INR)",
      "Split type",
      "Split details",
    ],
    ...expenses.map((e) => [
      day(e.date),
      "Expense",
      e.description,
      e.category,
      e.paidBy.name,
      rupees(e.amountPaise),
      e.splitType,
      e.splits.map((s) => `${s.user.name}: ${rupees(s.sharePaise)}`).join("; "),
    ]),
    ...settlements.map((s) => [
      day(s.createdAt),
      "Settlement",
      `Paid to ${s.toUser.name}`,
      "",
      s.fromUser.name,
      rupees(s.amountPaise),
      s.method,
      "",
    ]),
  ]);
};

module.exports = {
  loadLedger,
  computeNet,
  getBalances,
  listSettlements,
  createSettlement,
  exportGroupCsv,
};

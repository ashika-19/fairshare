const prisma = require("../config/prisma");
const { simplifyDebts } = require("../utils/simplifyDebts");
const { loadLedger, computeNet } = require("./balance.service");

const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const getDashboard = async (userId) => {
  const groups = await prisma.group.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, type: true },
  });

  const results = await Promise.all(
    groups.map(async (group) => {
      const ledger = await loadLedger(prisma, group.id);
      const net = computeNet(ledger);
      const names = new Map(ledger.members.map((m) => [m.id, m.name]));
      const payments = simplifyDebts(
        ledger.members.map((m) => ({
          userId: m.id,
          balancePaise: net.get(m.id) || 0,
        })),
      )
        .filter((p) => p.fromUserId === userId || p.toUserId === userId)
        .map((p) => {
          const give = p.fromUserId === userId;
          return {
            groupId: group.id,
            groupName: group.name,
            give,
            name: names.get(give ? p.toUserId : p.fromUserId),
            amountPaise: p.amountPaise,
          };
        });
      return {
        summary: { ...group, balancePaise: net.get(userId) || 0 },
        payments,
      };
    }),
  );

  const summaries = results.map((r) => r.summary);

  const mySplits = await prisma.expenseSplit.findMany({
    where: { userId, expense: { group: { members: { some: { userId } } } } },
    select: {
      sharePaise: true,
      expense: { select: { category: true, date: true } },
    },
  });

  const now = new Date();
  const months = new Map();
  for (let back = 5; back >= 0; back -= 1) {
    months.set(
      monthKey(new Date(now.getFullYear(), now.getMonth() - back, 1)),
      0,
    );
  }

  const categories = new Map();
  mySplits.forEach(({ sharePaise, expense }) => {
    categories.set(
      expense.category,
      (categories.get(expense.category) || 0) + sharePaise,
    );
    const key = monthKey(expense.date);
    if (months.has(key)) months.set(key, months.get(key) + sharePaise);
  });

  return {
    youOwePaise: summaries.reduce(
      (sum, g) => sum + Math.max(0, -g.balancePaise),
      0,
    ),
    youAreOwedPaise: summaries.reduce(
      (sum, g) => sum + Math.max(0, g.balancePaise),
      0,
    ),
    groups: summaries,
    payments: results.flatMap((r) => r.payments),
    byCategory: [...categories].map(([category, amountPaise]) => ({
      category,
      amountPaise,
    })),
    monthly: [...months].map(([month, amountPaise]) => ({
      month,
      amountPaise,
    })),
  };
};

module.exports = { getDashboard };

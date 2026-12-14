const MaxHeap = require("./maxHeap");

/**
 * Greedy debt simplification: the biggest debtor pays the biggest creditor.
 * O(n log n), and at most n - 1 payments for n people with non-zero balances.
 *
 * balances: [{ userId, balancePaise }]  positive = gets money, negative = owes money
 * returns:  [{ fromUserId, toUserId, amountPaise }]
 */
const simplifyDebts = (balances) => {
  const net = balances.reduce((sum, b) => sum + b.balancePaise, 0);
  if (net !== 0) throw new Error("Balances must add up to zero");

  const creditors = new MaxHeap();
  const debtors = new MaxHeap();

  balances.forEach(({ userId, balancePaise }) => {
    if (balancePaise > 0) creditors.push({ userId, amount: balancePaise });
    if (balancePaise < 0) debtors.push({ userId, amount: -balancePaise });
  });

  const payments = [];

  while (creditors.size() > 0 && debtors.size() > 0) {
    const creditor = creditors.pop();
    const debtor = debtors.pop();
    const amount = Math.min(creditor.amount, debtor.amount);

    payments.push({
      fromUserId: debtor.userId,
      toUserId: creditor.userId,
      amountPaise: amount,
    });

    if (creditor.amount > amount) {
      creditors.push({
        userId: creditor.userId,
        amount: creditor.amount - amount,
      });
    }
    if (debtor.amount > amount) {
      debtors.push({ userId: debtor.userId, amount: debtor.amount - amount });
    }
  }

  return payments;
};

module.exports = { simplifyDebts };

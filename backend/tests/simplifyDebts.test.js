const { simplifyDebts } = require("../src/utils/simplifyDebts");
const { distributeByWeights } = require("../src/utils/money");

const b = (userId, balancePaise) => ({ userId, balancePaise });

const applyPayments = (balances, payments) => {
  const result = new Map(balances.map((x) => [x.userId, x.balancePaise]));
  payments.forEach((p) => {
    result.set(p.fromUserId, result.get(p.fromUserId) + p.amountPaise);
    result.set(p.toUserId, result.get(p.toUserId) - p.amountPaise);
  });
  return [...result.values()];
};

describe("simplifyDebts", () => {
  test("returns no payments when everyone is settled", () => {
    expect(simplifyDebts([b(1, 0), b(2, 0), b(3, 0)])).toEqual([]);
    expect(simplifyDebts([])).toEqual([]);
  });

  test("single payer: everyone else pays that person", () => {
    const payments = simplifyDebts([
      b(1, 30000),
      b(2, -10000),
      b(3, -10000),
      b(4, -10000),
    ]);

    expect(payments).toHaveLength(3);
    expect(
      payments.every((p) => p.toUserId === 1 && p.amountPaise === 10000),
    ).toBe(true);
  });

  test("rounding: 100 rupees split 3 ways loses no paise", () => {
    const shares = distributeByWeights(10000, [1, 1, 1]);
    expect(shares).toEqual([3334, 3333, 3333]);

    const balances = [
      b(1, 10000 - shares[0]),
      b(2, -shares[1]),
      b(3, -shares[2]),
    ];
    const payments = simplifyDebts(balances);

    expect(payments).toEqual([
      { fromUserId: 2, toUserId: 1, amountPaise: 3333 },
      { fromUserId: 3, toUserId: 1, amountPaise: 3333 },
    ]);
    expect(applyPayments(balances, payments)).toEqual([0, 0, 0]);
  });

  test("settles everyone in at most n - 1 payments", () => {
    const balances = [
      b(1, 5000),
      b(2, 7000),
      b(3, -2000),
      b(4, -4000),
      b(5, -6000),
    ];
    const payments = simplifyDebts(balances);

    expect(payments.length).toBeLessThanOrEqual(balances.length - 1);
    expect(applyPayments(balances, payments).every((v) => v === 0)).toBe(true);
  });

  test("throws when balances do not add up to zero", () => {
    expect(() => simplifyDebts([b(1, 100), b(2, -99)])).toThrow(
      "add up to zero",
    );
  });
});

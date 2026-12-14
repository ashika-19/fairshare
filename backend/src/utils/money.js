const toPaise = (rupees) => Math.round(Number(rupees) * 100);

const formatRupees = (paise) => {
  const sign = paise < 0 ? "-" : "";
  const abs = Math.abs(paise);
  const rupees = Math.floor(abs / 100).toLocaleString("en-IN");
  const rest = String(abs % 100).padStart(2, "0");
  return `${sign}₹${rupees}.${rest}`;
};

/**
 * Splits an integer amount of paise in proportion to integer weights.
 * The parts always add up to the total. Leftover paise go to the largest
 * remainders first, and ties go to whoever comes first in the list.
 * distributeByWeights(10000, [1, 1, 1]) => [3334, 3333, 3333]
 */
const distributeByWeights = (totalPaise, weights) => {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (totalWeight <= 0) throw new Error("Total weight must be positive");

  // BigInt keeps totalPaise * weight exact even for very large amounts
  const total = BigInt(totalPaise);
  const divisor = BigInt(totalWeight);

  const parts = weights.map((weight, index) => {
    const product = total * BigInt(weight);
    return {
      index,
      share: Number(product / divisor),
      remainder: Number(product % divisor),
    };
  });

  let leftover = totalPaise - parts.reduce((sum, p) => sum + p.share, 0);

  const order = [...parts].sort(
    (a, b) => b.remainder - a.remainder || a.index - b.index,
  );
  for (let i = 0; leftover > 0; i += 1, leftover -= 1) {
    order[i].share += 1;
  }

  return parts.map((p) => p.share);
};

module.exports = { toPaise, formatRupees, distributeByWeights };

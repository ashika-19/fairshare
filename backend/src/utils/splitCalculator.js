const ApiError = require("./ApiError");
const { distributeByWeights, formatRupees } = require("./money");

const FULL_PERCENT = 10000; // basis points, 100.00%

const sumValues = (participants) =>
  participants.reduce((sum, p) => sum + p.value, 0);

const assertIntegers = (participants, min, message) => {
  const valid = participants.every(
    (p) => Number.isInteger(p.value) && p.value >= min,
  );
  if (!valid) throw new ApiError(400, message);
};

/**
 * participants: [{ userId, value }]
 * value: EXACT = paise, PERCENTAGE = basis points, SHARES = share count, EQUAL = ignored
 * returns: [{ userId, sharePaise, inputValue }]
 */
const calculateSplits = ({ amountPaise, splitType, participants }) => {
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    throw new ApiError(400, "Amount must be greater than zero");
  }
  if (!Array.isArray(participants) || participants.length === 0) {
    throw new ApiError(400, "Select at least one participant");
  }
  if (new Set(participants.map((p) => p.userId)).size !== participants.length) {
    throw new ApiError(400, "A participant is listed twice");
  }

  let shares;

  switch (splitType) {
    case "EQUAL":
      shares = distributeByWeights(
        amountPaise,
        participants.map(() => 1),
      );
      break;

    case "EXACT": {
      assertIntegers(
        participants,
        0,
        "Enter a valid amount for every participant",
      );
      const total = sumValues(participants);
      if (total !== amountPaise) {
        throw new ApiError(
          400,
          `Exact amounts add up to ${formatRupees(total)}, but the expense is ${formatRupees(amountPaise)}`,
        );
      }
      shares = participants.map((p) => p.value);
      break;
    }

    case "PERCENTAGE":
      assertIntegers(
        participants,
        0,
        "Enter a valid percentage for every participant",
      );
      if (sumValues(participants) !== FULL_PERCENT) {
        throw new ApiError(400, "Percentages must add up to 100");
      }
      shares = distributeByWeights(
        amountPaise,
        participants.map((p) => p.value),
      );
      break;

    case "SHARES":
      assertIntegers(
        participants,
        1,
        "Shares must be whole numbers of 1 or more",
      );
      shares = distributeByWeights(
        amountPaise,
        participants.map((p) => p.value),
      );
      break;

    default:
      throw new ApiError(400, "Unknown split type");
  }

  return participants.map((p, i) => ({
    userId: p.userId,
    sharePaise: shares[i],
    inputValue: splitType === "EQUAL" ? null : p.value,
  }));
};

module.exports = { calculateSplits };

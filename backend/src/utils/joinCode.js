const { randomInt } = require("crypto");

// No 0/O or 1/I, so codes are easy to read out to friends
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const generateJoinCode = (length = 6) =>
  Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

module.exports = { generateJoinCode };

const escapeCell = (value) => {
  let text = String(value ?? "");
  // Stop Excel from running user text as a formula
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** The leading BOM makes Excel read the file as UTF-8. */
const toCsv = (rows) =>
  `\uFEFF${rows.map((row) => row.map(escapeCell).join(",")).join("\r\n")}`;

module.exports = { toCsv };

import { toRupees } from "./money";

/** Opens a UPI app on phones. The same string is used for the QR code. */
export const buildUpiLink = ({
  upiId,
  name,
  amountPaise,
  note = "FairShare settle up",
}) => {
  const params = {
    pa: upiId,
    pn: name,
    am: toRupees(amountPaise),
    cu: "INR",
    tn: note,
  };

  const query = Object.entries(params)
    .map(
      ([key, value]) =>
        `${key}=${encodeURIComponent(value).replace(/%40/g, "@")}`,
    )
    .join("&");

  return `upi://pay?${query}`;
};

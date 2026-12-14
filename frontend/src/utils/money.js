const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export const formatMoney = (paise = 0) => inr.format(paise / 100);

export const toPaise = (rupees) => {
  const value = Math.round(Number(rupees) * 100);
  return Number.isFinite(value) ? value : 0;
};

export const toRupees = (paise) => (paise / 100).toFixed(2);

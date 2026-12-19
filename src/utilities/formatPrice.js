//Prices of 1 or more get 2 decimals, smaller ones 4 significant digits,
//so that cheap assets do not show as 0.00.
export const formatPrice = (value) => {
  const number = parseFloat(value);
  if (!Number.isFinite(number)) return value;
  if (Math.abs(number) >= 1 || number === 0) return number.toFixed(2);
  return String(parseFloat(number.toPrecision(4)));
};

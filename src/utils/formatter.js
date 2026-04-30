/**
 * Formats a USD price with proper decimal places.
 * - Very small prices (< $0.01): shows 8 decimal places with $ sign
 * - Normal prices: uses Intl formatter (e.g. $45,123.00)
 */
export const formatPrice = (price) => {
  if (!price && price !== 0) return "N/A";
  if (price < 0.01) return `$${price.toFixed(8)}`;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
};

/**
 * Formats large market cap / volume numbers into readable abbreviations.
 * e.g. 1,200,000,000 → "1.20B"
 */
export const formatMarketCap = (value) => {
  if (!value && value !== 0) return "N/A";
  if (value >= 1e12) return `${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9)  return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6)  return `${(value / 1e6).toFixed(2)}M`;
  return value.toLocaleString();
};

/**
 * Formats a percentage with sign and 2 decimal places.
 * e.g. -3.456 → "-3.46%"
 */
export const formatPercent = (value) => {
  if (value === null || value === undefined) return "N/A";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
};
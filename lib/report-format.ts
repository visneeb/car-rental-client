export const formatAmount = (amount: string | number, compact = false) =>
  Number(amount).toLocaleString(
    "en-US",
    compact
      ? { notation: "compact", maximumFractionDigits: 1 }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  );

// Bar length as a share of the largest value.
export const share = (value: number, max: number) =>
  `${(value / (max || 1)) * 100}%`;

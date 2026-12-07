// Below this, volumes stay in ml, so everyday amounts don't flip between ml and l within one list.
const LITRE_THRESHOLD_ML = 10_000;

export const formatNumber = (value: number, language: string, fractionDigits = 0): string =>
  value.toLocaleString(language, { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits });

export const formatVolume = (ml: number, language: string): string =>
  ml >= LITRE_THRESHOLD_ML ? `${formatNumber(ml / 1000, language, 1)} l` : `${formatNumber(ml, language)} ml`;

/** Costs are stored in hundredths of the currency (cents), which itself is not configured. */
export const formatCost = (cents: number, language: string): string => formatNumber(cents / 100, language, 2);

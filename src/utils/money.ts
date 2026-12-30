// Parses a typed amount. Returns null when the input is invalid or ambiguous.
export function parseAmount(input: string): number | null {
  const text = input
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".")
    .replace(/٬/g, ",");

  let normalized: string;
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(text)) {
    normalized = text.replace(/,/g, ""); // 1,000 or 1,000.50
  } else if (/^\d+([.,]\d{1,2})?$/.test(text)) {
    normalized = text.replace(",", "."); // 2.50 or 2,50
  } else {
    return null; // e.g. 50.000, 12abc
  }

  const value = Number(normalized);
  return value > 0 ? value : null;
}

// Removes floating point residue, so settled balances are exactly 0.
export const roundMoney = (value: number): number =>
  Math.round(value * 100) / 100;

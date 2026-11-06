export const parseAmount = (input: string): number => {
  const normalized = input
    .trim()
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06f0-\u06f9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    )
    .replace(/\u066b/g, ".")
    .replace(/\u066c/g, ",");

  if (!/^(?:(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)(?:\.[0-9]*)?|\.[0-9]+)$/.test(normalized)) {
    return NaN;
  }

  const amount = Number(normalized.replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : NaN;
};

export const formatDate = (
  timestamp: number,
  locale: string = "ar-EG",
): string => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
};

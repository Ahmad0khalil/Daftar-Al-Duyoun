export const LEVANT_MONTHS = [
  "كانون الثاني",
  "شباط",
  "آذار",
  "نيسان",
  "أيار",
  "حزيران",
  "تموز",
  "آب",
  "أيلول",
  "تشرين الأول",
  "تشرين الثاني",
  "كانون الأول",
];

export const formatLevantDate = (timestamp: number, language: string) => {
  const date = new Date(timestamp * 1000);

  // If language is NOT Arabic, return standard format
  if (language !== "ar") {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  }

  // If language IS Arabic, return your custom Levant format
  // Note: date.getMonth() returns 0-11, so it matches your array index perfectly
  return `${date.getDate()} ${LEVANT_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

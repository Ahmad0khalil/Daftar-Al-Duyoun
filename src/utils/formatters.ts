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

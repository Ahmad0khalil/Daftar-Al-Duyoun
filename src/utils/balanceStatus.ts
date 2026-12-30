import { colors } from "@/constants/theme";
import { CurrencyTotals } from "@/services/dashboardService";

export type BalanceStatus = "debtor" | "creditor" | "balanced";

export function isCustomerDebtor(
  totalsByCurrency: Record<string, CurrencyTotals>,
  activeCurrencies: string[],
): boolean {
  return activeCurrencies.some(
    (code) => (totalsByCurrency[code]?.net ?? 0) > 0,
  );
}

export function isCustomerCreditor(
  totalsByCurrency: Record<string, CurrencyTotals>,
  activeCurrencies: string[],
): boolean {
  return activeCurrencies.some(
    (code) => (totalsByCurrency[code]?.net ?? 0) < 0,
  );
}

export function isCustomerBalanced(
  totalsByCurrency: Record<string, CurrencyTotals>,
  activeCurrencies: string[],
): boolean {
  if (activeCurrencies.length === 0) return true;
  return activeCurrencies.every(
    (code) => (totalsByCurrency[code]?.net ?? 0) === 0,
  );
}

// A currency's status only ever compares debts/payments within that same
// currency — totals are never mixed or summed across currencies.
export function getCurrencyStatus(net: number): BalanceStatus {
  if (net > 0) return "debtor";
  if (net < 0) return "creditor";
  return "balanced";
}

export function getStatusColor(status: BalanceStatus): string {
  switch (status) {
    case "debtor":
      return colors.danger;
    case "creditor":
      return colors.success;
    default:
      return colors.muted[600];
  }
}

export function getStatusIcon(status: BalanceStatus) {
  switch (status) {
    case "debtor":
      return "trending-up" as const;
    case "creditor":
      return "trending-down" as const;
    default:
      return "remove-circle-outline" as const;
  }
}

// Share (0-100) of the ratio bar taken up by debts vs payments.
export function getDebtRatio(debts: number, payments: number): number {
  const total = debts + payments;
  if (total <= 0) return 50;
  return (debts / total) * 100;
}

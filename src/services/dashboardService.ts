import { roundMoney } from "@/utils/money";
import { SQLiteDatabase } from "expo-sqlite";

export interface CurrencyTotals {
  debts: number;
  payments: number;
  net: number;
}

export interface DashboardSummary {
  totals_by_currency: Record<string, CurrencyTotals>;
  active_currencies: string[];
  customers_count: number;
  transactions_count: number;
}

export interface RecentTransaction {
  id: number;
  customer_id: number;
  customer_name: string;
  type: "debt" | "payment";
  amount: number;
  currency: string;
  description?: string;
  created_at: number;
}

export const getDashboardSummary = async (
  db: SQLiteDatabase,
): Promise<DashboardSummary> => {
  try {
    // Dynamically groups by whatever currencies exist in the DB
    const currencyRows = await db.getAllAsync<{
      currency: string;
      total_debts: number;
      total_payments: number;
    }>(`
      SELECT
        currency,
        COALESCE(SUM(CASE WHEN type = 'debt' THEN amount ELSE 0 END), 0) as total_debts,
        COALESCE(SUM(CASE WHEN type = 'payment' THEN amount ELSE 0 END), 0) as total_payments
      FROM transactions
      GROUP BY currency
      ORDER BY currency
    `);

    const totals_by_currency: Record<string, CurrencyTotals> = {};
    const active_currencies: string[] = [];

    for (const row of currencyRows) {
      totals_by_currency[row.currency] = {
        debts: row.total_debts,
        payments: row.total_payments,
        net: roundMoney(row.total_debts - row.total_payments),
      };
      active_currencies.push(row.currency);
    }

    const customersResult = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM customers`,
    );

    const transactionsResult = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM transactions`,
    );

    return {
      totals_by_currency,
      active_currencies,
      customers_count: customersResult?.count || 0,
      transactions_count: transactionsResult?.count || 0,
    };
  } catch (error) {
    console.error("Error getting dashboard summary:", error);
    throw error;
  }
};

export const getRecentTransactions = async (
  db: SQLiteDatabase,
  limit: number = 5,
): Promise<RecentTransaction[]> => {
  try {
    const transactions = await db.getAllAsync<RecentTransaction>(
      `
      SELECT
        t.id,
        t.customer_id,
        c.name as customer_name,
        t.type,
        t.amount,
        t.currency,
        t.description,
        t.created_at
      FROM transactions t
      JOIN customers c ON t.customer_id = c.id
      ORDER BY t.created_at DESC
      LIMIT ?
      `,
      [limit],
    );
    return transactions;
  } catch (error) {
    console.error("Error getting recent transactions:", error);
    throw error;
  }
};

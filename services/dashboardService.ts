// services/dashboardService.ts
import { SQLiteDatabase } from "expo-sqlite";

export interface DashboardSummary {
  total_debts: number;
  total_payments: number;
  net_balance: number;
  customers_count: number;
  transactions_count: number;
}

export interface RecentTransaction {
  id: number;
  customer_id: number;
  customer_name: string;
  type: "debt" | "payment";
  amount: number;
  description?: string;
  created_at: number;
}

export const getDashboardSummary = async (
  db: SQLiteDatabase,
): Promise<DashboardSummary> => {
  try {
    // Get transaction summary (excluding soft-deleted transactions)
    const transactionResult = await db.getFirstAsync<{
      total_debts: number;
      total_payments: number;
    }>(`
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'debt' THEN amount ELSE 0 END), 0) as total_debts,
        COALESCE(SUM(CASE WHEN type = 'payment' THEN ABS(amount) ELSE 0 END), 0) as total_payments
      FROM transactions
      WHERE deleted_at IS NULL
    `);

    // Get customers count (excluding soft-deleted customers)
    const customersResult = await db.getFirstAsync<{ count: number }>(`
      SELECT COUNT(*) as count FROM customers WHERE deleted_at IS NULL
    `);

    // Get transactions count (excluding soft-deleted transactions)
    const transactionsResult = await db.getFirstAsync<{ count: number }>(`
      SELECT COUNT(*) as count FROM transactions WHERE deleted_at IS NULL
    `);

    const total_debts = transactionResult?.total_debts || 0;
    const total_payments = transactionResult?.total_payments || 0;
    const net_balance = total_debts - total_payments;

    return {
      total_debts,
      total_payments,
      net_balance,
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
        t.created_at,
        t.description
      FROM transactions t
      JOIN customers c ON t.customer_id = c.id
      WHERE t.deleted_at IS NULL AND c.deleted_at IS NULL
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

import { SQLiteDatabase } from "expo-sqlite";

export type CustomerSummary = {
  id: number;
  name: string;
  balance: number;
};

export type CustomerDetails = {
  id: number;
  name: string;
  balance: number;
  total_debts: number;
  total_payments: number;
  transactions: Transaction[];
};

export type Transaction = {
  id: number;
  type: string;
  amount: number;
  created_at: number;
  formatted_date?: string;
  description?: string;
};

export const getLedgerData = async (
  db: SQLiteDatabase,
): Promise<CustomerSummary[]> => {
  try {
    const query = `
      SELECT 
        c.id, 
        c.name, 
        COALESCE(SUM(t.amount), 0) as balance
      FROM customers c
      LEFT JOIN transactions t ON c.id = t.customer_id
      GROUP BY c.id, c.name
      ORDER BY c.name ASC
    `;
    return await db.getAllAsync<CustomerSummary>(query);
  } catch (error) {
    console.error("Error getting ledger data:", error);
    throw error;
  }
};

export const getCustomerDetails = async (
  db: SQLiteDatabase,
  customerId: number,
): Promise<CustomerDetails | null> => {
  try {
    const customerResult = await db.getFirstAsync<{
      id: number;
      name: string;
      balance: number;
      total_debts: number;
      total_payments: number;
    }>(
      `
      SELECT 
        c.id,
        c.name,
        COALESCE(SUM(t.amount), 0) as balance,
        COALESCE(SUM(CASE WHEN t.type = 'debt' THEN t.amount ELSE 0 END), 0) as total_debts,
        COALESCE(SUM(CASE WHEN t.type = 'payment' THEN ABS(t.amount) ELSE 0 END), 0) as total_payments
      FROM customers c
      LEFT JOIN transactions t ON c.id = t.customer_id
      WHERE c.id = ?
      GROUP BY c.id, c.name
      `,
      [customerId],
    );

    if (!customerResult) return null;

    const transactions = await db.getAllAsync<Transaction>(
      `
      SELECT id, type, amount, created_at, description
      FROM transactions
      WHERE customer_id = ?
      ORDER BY created_at DESC
      `,
      [customerId],
    );

    return {
      ...customerResult,
      transactions: transactions.map((t) => ({
        ...t,
        formatted_date: formatDate(t.created_at),
      })),
    };
  } catch (error) {
    console.error("Error getting customer details:", error);
    throw error;
  }
};

export const addCustomerTransaction = async (
  db: SQLiteDatabase,
  customerId: number,
  amount: number,
  type: "debt" | "payment",
  description?: string | null,
) => {
  try {
    const signedAmount = type === "debt" ? amount : -amount;
    const now = Math.floor(Date.now() / 1000);

    await db.runAsync(
      `INSERT INTO transactions (customer_id, type, amount, created_at, updated_at, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [customerId, type, signedAmount, now, now, description || null],
    );
    return { success: true };
  } catch (error) {
    console.error("Error adding transaction:", error);
    throw error;
  }
};

export const deleteTransaction = async (
  db: SQLiteDatabase,
  transactionId: number,
) => {
  try {
    await db.runAsync("DELETE FROM transactions WHERE id = ?", [transactionId]);
    return { success: true };
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw error;
  }
};

export const deleteCustomer = async (
  db: SQLiteDatabase,
  customerId: number,
) => {
  try {
    await db.withExclusiveTransactionAsync(async () => {
      await db.runAsync("DELETE FROM transactions WHERE customer_id = ?", [
        customerId,
      ]);
      await db.runAsync("DELETE FROM customers WHERE id = ?", [customerId]);
    });
    return { success: true };
  } catch (error) {
    console.error("Error deleting customer:", error);
    throw error;
  }
};

export const searchCustomers = async (
  db: SQLiteDatabase,
  searchTerm: string,
): Promise<CustomerSummary[]> => {
  try {
    const query = `
      SELECT c.id, c.name, COALESCE(SUM(t.amount), 0) as balance
      FROM customers c
      LEFT JOIN transactions t ON c.id = t.customer_id
      WHERE c.name LIKE ?
      GROUP BY c.id, c.name
      ORDER BY c.name ASC
    `;
    return await db.getAllAsync<CustomerSummary>(query, [`%${searchTerm}%`]);
  } catch (error) {
    console.error("Error searching customers:", error);
    throw error;
  }
};

const formatDate = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

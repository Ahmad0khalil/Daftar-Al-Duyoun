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
  date?: string;
};

// Get all customers with their balances (excluding soft-deleted customers)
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
      LEFT JOIN transactions t ON c.id = t.customer_id AND t.deleted_at IS NULL
      WHERE c.deleted_at IS NULL
      GROUP BY c.id, c.name
      ORDER BY c.name ASC
    `;

    const customers = await db.getAllAsync<CustomerSummary>(query);
    return customers;
  } catch (error) {
    console.error("Error getting ledger data:", error);
    throw error;
  }
};

// Get customer details with transaction history (excluding soft-deleted)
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
      LEFT JOIN transactions t ON c.id = t.customer_id AND t.deleted_at IS NULL
      WHERE c.id = ? AND c.deleted_at IS NULL
      GROUP BY c.id, c.name
      `,
      [customerId],
    );

    if (!customerResult) {
      return null;
    }

    const transactions = await db.getAllAsync<Transaction>(
      `
      SELECT 
        id,
        type,
        amount,
        created_at,
        description
      FROM transactions
      WHERE customer_id = ? AND deleted_at IS NULL
      ORDER BY created_at DESC
      `,
      [customerId],
    );

    const formattedTransactions = transactions.map((transaction) => ({
      ...transaction,
      formatted_date: formatDate(transaction.created_at),
      created_at: transaction.created_at,
      amount: transaction.amount,
    }));

    return {
      id: customerResult.id,
      name: customerResult.name,
      balance: customerResult.balance,
      total_debts: customerResult.total_debts,
      total_payments: customerResult.total_payments,
      transactions: formattedTransactions,
    };
  } catch (error) {
    console.error("Error getting customer details:", error);
    throw error;
  }
};

// Add a transaction to a specific customer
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
      `
      INSERT INTO transactions (customer_id, type, amount, created_at, updated_at, is_synced, description)
      VALUES (?, ?, ?, ?, ?, 0, ?)
      `,
      [customerId, type, signedAmount, now, now, description || null],
    );

    return { success: true };
  } catch (error) {
    console.error("Error adding customer transaction:", error);
    throw error;
  }
};

// Soft delete a single transaction
export const deleteTransaction = async (
  db: SQLiteDatabase,
  transactionId: number,
) => {
  try {
    const now = Math.floor(Date.now() / 1000);
    await db.runAsync(
      "UPDATE transactions SET deleted_at = ?, updated_at = ? WHERE id = ?",
      [now, now, transactionId],
    );
    return { success: true };
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw error;
  }
};

// Soft delete a customer and all their transactions
export const deleteCustomer = async (
  db: SQLiteDatabase,
  customerId: number,
) => {
  try {
    const now = Math.floor(Date.now() / 1000);

    await db.withExclusiveTransactionAsync(async () => {
      // Soft delete all transactions of this customer
      await db.runAsync(
        "UPDATE transactions SET deleted_at = ?, updated_at = ? WHERE customer_id = ? AND deleted_at IS NULL",
        [now, now, customerId],
      );
      // Soft delete the customer
      await db.runAsync(
        "UPDATE customers SET deleted_at = ?, updated_at = ? WHERE id = ?",
        [now, now, customerId],
      );
    });
    return { success: true };
  } catch (error) {
    console.error("Error deleting customer:", error);
    throw error;
  }
};

// Permanently delete a transaction (hard delete - use with caution)
export const hardDeleteTransaction = async (
  db: SQLiteDatabase,
  transactionId: number,
) => {
  try {
    await db.runAsync("DELETE FROM transactions WHERE id = ?", [transactionId]);
    return { success: true };
  } catch (error) {
    console.error("Error hard deleting transaction:", error);
    throw error;
  }
};

// Permanently delete a customer and their transactions (hard delete - use with caution)
export const hardDeleteCustomer = async (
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
    console.error("Error hard deleting customer:", error);
    throw error;
  }
};

// Restore a soft-deleted customer and their transactions
export const restoreCustomer = async (
  db: SQLiteDatabase,
  customerId: number,
) => {
  try {
    const now = Math.floor(Date.now() / 1000);

    await db.withExclusiveTransactionAsync(async () => {
      // Restore the customer
      await db.runAsync(
        "UPDATE customers SET deleted_at = NULL, updated_at = ? WHERE id = ?",
        [now, customerId],
      );
      // Restore all transactions of this customer
      await db.runAsync(
        "UPDATE transactions SET deleted_at = NULL, updated_at = ? WHERE customer_id = ?",
        [now, customerId],
      );
    });
    return { success: true };
  } catch (error) {
    console.error("Error restoring customer:", error);
    throw error;
  }
};

// Restore a soft-deleted transaction
export const restoreTransaction = async (
  db: SQLiteDatabase,
  transactionId: number,
) => {
  try {
    const now = Math.floor(Date.now() / 1000);
    await db.runAsync(
      "UPDATE transactions SET deleted_at = NULL, updated_at = ? WHERE id = ?",
      [now, transactionId],
    );
    return { success: true };
  } catch (error) {
    console.error("Error restoring transaction:", error);
    throw error;
  }
};

// Get soft-deleted customers (for admin/recovery purposes)
export const getDeletedCustomers = async (
  db: SQLiteDatabase,
): Promise<CustomerSummary[]> => {
  try {
    const query = `
      SELECT 
        c.id, 
        c.name, 
        COALESCE(SUM(t.amount), 0) as balance
      FROM customers c
      LEFT JOIN transactions t ON c.id = t.customer_id AND t.deleted_at IS NULL
      WHERE c.deleted_at IS NOT NULL
      GROUP BY c.id, c.name
      ORDER BY c.name ASC
    `;

    const customers = await db.getAllAsync<CustomerSummary>(query);
    return customers;
  } catch (error) {
    console.error("Error getting deleted customers:", error);
    throw error;
  }
};

// Search customers by name (excluding soft-deleted)
export const searchCustomers = async (
  db: SQLiteDatabase,
  searchTerm: string,
): Promise<CustomerSummary[]> => {
  try {
    const query = `
      SELECT 
        c.id, 
        c.name, 
        COALESCE(SUM(t.amount), 0) as balance
      FROM customers c
      LEFT JOIN transactions t ON c.id = t.customer_id AND t.deleted_at IS NULL
      WHERE c.name LIKE ? AND c.deleted_at IS NULL
      GROUP BY c.id, c.name
      ORDER BY c.name ASC
    `;

    const customers = await db.getAllAsync<CustomerSummary>(query, [
      `%${searchTerm}%`,
    ]);
    return customers;
  } catch (error) {
    console.error("Error searching customers:", error);
    throw error;
  }
};

const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

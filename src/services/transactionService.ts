import { SQLiteDatabase } from "expo-sqlite";

export const addTransaction = async (
  db: SQLiteDatabase,
  name: string,
  amount: number,
  type: "debt" | "payment",
  description: string | null,
) => {
  let customerId: number;

  await db.withExclusiveTransactionAsync(async () => {
    const now = Math.floor(Date.now() / 1000);

    // 1. Check for the customer regardless of their deleted_at status
    let customer = await db.getFirstAsync<{
      id: number;
      deleted_at: number | null;
    }>("SELECT id, deleted_at FROM customers WHERE name = ?", [name]);

    if (customer) {
      customerId = customer.id;
      // 2. If they were deleted, "revive" them by setting deleted_at to NULL
      if (customer.deleted_at !== null) {
        await db.runAsync(
          "UPDATE customers SET deleted_at = NULL, updated_at = ? WHERE id = ?",
          [now, customerId],
        );
      } else {
        await db.runAsync("UPDATE customers SET updated_at = ? WHERE id = ?", [
          now,
          customerId,
        ]);
      }
    } else {
      // 3. Only insert if they truly don't exist at all
      await db.runAsync(
        "INSERT INTO customers (name, created_at, updated_at, is_synced) VALUES (?, ?, ?, 0)",
        [name, now, now],
      );
      const row = await db.getFirstAsync<{ id: number }>(
        "SELECT last_insert_rowid() as id",
      );
      customerId = row!.id;
    }

    // 4. Add the transaction
    const signedAmount = type === "debt" ? amount : -amount;
    await db.runAsync(
      "INSERT INTO transactions (customer_id, type, amount, description, created_at, updated_at, is_synced) VALUES (?, ?, ?, ?, ?, ?, 0)",
      [customerId, type, signedAmount, description || null, now, now],
    );
  });

  return { success: true };
};

// Get all customers with their balances
export const getLedgerData = async (db: SQLiteDatabase) => {
  const customers = await db.getAllAsync<{
    id: number;
    name: string;
    balance: number;
  }>(`
    SELECT 
      c.id, c.name, COALESCE(SUM(t.amount), 0) as balance
    FROM customers c
    LEFT JOIN transactions t ON c.id = t.customer_id AND t.deleted_at IS NULL
    WHERE c.deleted_at IS NULL
    GROUP BY c.id, c.name
    ORDER BY c.name ASC
  `);

  return customers;
};

// Get dashboard summary
export const getDashboardSummary = async (db: SQLiteDatabase) => {
  const result = await db.getFirstAsync<{
    net_balance: number;
    total_debt: number;
    total_credit: number;
    customers_count: number;
    transactions_count: number;
  }>(`
    SELECT 
      COALESCE(SUM(
        CASE 
          WHEN t.type = 'debt' THEN t.amount
          WHEN t.type = 'payment' THEN t.amount
          ELSE 0
        END
      ), 0) as net_balance,
      COALESCE(SUM(
        CASE 
          WHEN t.type = 'debt' THEN t.amount
          ELSE 0
        END
      ), 0) as total_debt,
      COALESCE(SUM(
        CASE 
          WHEN t.type = 'payment' THEN ABS(t.amount)
          ELSE 0
        END
      ), 0) as total_credit,
      COUNT(DISTINCT c.id) as customers_count,
      COUNT(t.id) as transactions_count
    FROM customers c
    LEFT JOIN transactions t ON c.id = t.customer_id
  `);

  return (
    result || {
      net_balance: 0,
      total_debt: 0,
      total_credit: 0,
      customers_count: 0,
      transactions_count: 0,
    }
  );
};

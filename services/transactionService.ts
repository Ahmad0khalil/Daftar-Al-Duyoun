import { SQLiteDatabase } from "expo-sqlite";

export const addTransaction = async (
  db: SQLiteDatabase,
  name: string,
  amount: number,
  type: "debt" | "payment",
) => {
  let customerId = 0;

  await db.withExclusiveTransactionAsync(async () => {
    const transactionType = type;
    const signedAmount = type === "debt" ? amount : -amount;
    const now = Math.floor(Date.now() / 1000);

    // Check if customer exists
    let customer = await db.getFirstAsync<{ id: number }>(
      "SELECT id FROM customers WHERE name = ?",
      [name],
    );

    if (!customer) {
      await db.runAsync(
        "INSERT INTO customers (name, created_at, updated_at, is_synced) VALUES (?, ?, ?, 0)",
        [name, now, now],
      );

      customer = await db.getFirstAsync<{ id: number }>(
        "SELECT last_insert_rowid() as id",
      );
    } else {
      await db.runAsync("UPDATE customers SET updated_at = ? WHERE id = ?", [
        now,
        customer.id,
      ]);
    }

    if (!customer) {
      throw new Error("Failed to create or find customer");
    }

    customerId = customer.id;

    await db.runAsync(
      "INSERT INTO transactions (customer_id, type, amount, created_at, updated_at, is_synced) VALUES (?, ?, ?, ?, ?, 0)",
      [customer.id, transactionType, signedAmount, now, now],
    );
  });

  return { success: true, customerId };
};

// Get all customers with their balances
export const getLedgerData = async (db: SQLiteDatabase) => {
  const customers = await db.getAllAsync<{
    id: number;
    name: string;
    balance: number;
  }>(`
    SELECT 
      c.id,
      c.name,
      COALESCE(SUM(
        CASE 
          WHEN t.type = 'debt' THEN t.amount
          WHEN t.type = 'payment' THEN t.amount
          ELSE 0
        END
      ), 0) as balance
    FROM customers c
    LEFT JOIN transactions t ON c.id = t.customer_id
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

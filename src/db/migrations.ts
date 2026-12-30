import { SQLiteDatabase } from "expo-sqlite";

export const migrateDatabase = async (db: SQLiteDatabase) => {
  try {
    // Check if created_at column exists in customers table
    const tableInfo = await db.getAllAsync<{ name: string }>(
      "PRAGMA table_info(customers)",
    );

    const hasCreatedAt = tableInfo.some((col) => col.name === "created_at");

    if (!hasCreatedAt) {
      // Add created_at column with default value
      await db.execAsync(`
        ALTER TABLE customers ADD COLUMN created_at INTEGER DEFAULT (strftime('%s', 'now'));
        ALTER TABLE customers ADD COLUMN updated_at INTEGER DEFAULT (strftime('%s', 'now'));
      `);
      console.log("Added timestamp columns to customers table");
    }

    // Do the same for transactions table
    const transactionsInfo = await db.getAllAsync<{ name: string }>(
      "PRAGMA table_info(transactions)",
    );

    const hasTransCreatedAt = transactionsInfo.some(
      (col) => col.name === "created_at",
    );

    if (!hasTransCreatedAt) {
      await db.execAsync(`
        ALTER TABLE transactions ADD COLUMN created_at INTEGER DEFAULT (strftime('%s', 'now'));
        ALTER TABLE transactions ADD COLUMN updated_at INTEGER DEFAULT (strftime('%s', 'now'));
      `);
      console.log("Added timestamp columns to transactions table");
    }

    const updatedTransactionsInfo = await db.getAllAsync<{ name: string }>(
      "PRAGMA table_info(transactions)",
    );
    const hasCurrency = updatedTransactionsInfo.some(
      (col) => col.name === "currency",
    );
    if (!hasCurrency) {
      await db.execAsync(`
        ALTER TABLE transactions ADD COLUMN currency TEXT DEFAULT 'SYP';
      `);
      await db.runAsync(
        "UPDATE transactions SET currency = 'SYP' WHERE currency IS NULL",
      );
      console.log("Added currency column to transactions table");
    }

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS exchange_rates (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        syp_to_usd REAL DEFAULT 14000,
        syp_to_try REAL DEFAULT 400,
        updated_at INTEGER DEFAULT (strftime('%s', 'now'))
      );
      INSERT OR IGNORE INTO exchange_rates (id, syp_to_usd, syp_to_try)
      VALUES (1, 14000, 400);
    `);
  } catch (error) {
    console.error("Error migrating database:", error);
    throw error;
  }
};

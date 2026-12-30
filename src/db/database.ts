import { migrateDatabase } from "@/db/migrations";
import { SQLiteDatabase } from "expo-sqlite";

export const initDatabase = async (db: SQLiteDatabase) => {
  try {
    // 0. Drop existing tables if needed (for development)
    // await db.execAsync(`
    //    DROP TABLE IF EXISTS transactions;
    //    DROP TABLE IF EXISTS customers;
    //  `);
    // await db.execAsync(`PRAGMA foreign_keys = ON;`);

    // 1. MUST run this on every connection to enable CASCADE DELETE
    await db.execAsync(`PRAGMA foreign_keys = ON;`);

    // 2. Create tables
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        updated_at INTEGER DEFAULT (strftime('%s', 'now')),
        is_synced INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('debt', 'payment')),
        amount REAL NOT NULL,
        description TEXT,
        currency TEXT DEFAULT 'SYP',
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        updated_at INTEGER DEFAULT (strftime('%s', 'now')),
        is_synced INTEGER DEFAULT 0,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS exchange_rates (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        syp_to_usd REAL DEFAULT 14000,
        syp_to_try REAL DEFAULT 400,
        updated_at INTEGER DEFAULT (strftime('%s', 'now'))
      );
    `);

    // 3. Initialize default exchange rate
    await db.execAsync(`
      INSERT OR IGNORE INTO exchange_rates (id, syp_to_usd, syp_to_try) 
      VALUES (1, 14000, 400);
    `);

    // 4. Create indexes for performance (Removed name index as name is already UNIQUE)
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_transactions_customer_id ON transactions(customer_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);
    `);

    await migrateDatabase(db);

    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Error initializing database:", error);
    throw error;
  }
};

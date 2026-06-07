import { SQLiteDatabase } from "expo-sqlite";

export const resetDatabase = async (db: SQLiteDatabase) => {
  try {
    await db.execAsync(`
      DROP TABLE IF EXISTS transactions;
      DROP TABLE IF EXISTS customers;
    `);
    console.log("Database reset successfully");
  } catch (error) {
    console.error("Error resetting database:", error);
    throw error;
  }
};

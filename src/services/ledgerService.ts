import { CurrencyTotals } from "@/services/dashboardService";
import { roundMoney } from "@/utils/money";
import { SQLiteDatabase } from "expo-sqlite";

export type CustomerBalances = {
  totals_by_currency: Record<string, CurrencyTotals>;
  active_currencies: string[];
};

export type CustomerSummary = CustomerBalances & {
  id: number;
  name: string;
};

export type CustomerDetails = CustomerSummary & {
  transactions: Transaction[];
};

export type Transaction = {
  id: number;
  type: "debt" | "payment";
  amount: number;
  currency: string;
  created_at: number;
  formatted_date?: string;
  description?: string;
};

const EMPTY_BALANCES: CustomerBalances = {
  totals_by_currency: {},
  active_currencies: [],
};

type CurrencyRow = {
  customer_id: number;
  currency: string;
  total_debts: number;
  total_payments: number;
};

const buildCustomerBalances = (
  rows: Omit<CurrencyRow, "customer_id">[],
): CustomerBalances => {
  const totals_by_currency: Record<string, CurrencyTotals> = {};
  const active_currencies: string[] = [];

  for (const row of rows) {
    totals_by_currency[row.currency] = {
      debts: row.total_debts,
      payments: row.total_payments,
      net: roundMoney(row.total_debts - row.total_payments),
    };
    active_currencies.push(row.currency);
  }

  return { totals_by_currency, active_currencies };
};

// Fetches per-currency debt/payment totals for one or more customers in a
// single query, grouped so a customer who owes in SYP and is owed in USD
// at the same time keeps those two balances separate.
const getBalancesByCustomer = async (
  db: SQLiteDatabase,
  customerIds: number[],
): Promise<Map<number, CustomerBalances>> => {
  if (customerIds.length === 0) return new Map();

  const placeholders = customerIds.map(() => "?").join(", ");
  const rows = await db.getAllAsync<CurrencyRow>(
    `
    SELECT
      customer_id,
      currency,
      COALESCE(SUM(CASE WHEN type = 'debt' THEN amount ELSE 0 END), 0) as total_debts,
      COALESCE(SUM(CASE WHEN type = 'payment' THEN amount ELSE 0 END), 0) as total_payments
    FROM transactions
    WHERE customer_id IN (${placeholders})
    GROUP BY customer_id, currency
    `,
    customerIds,
  );

  const rowsByCustomer = new Map<number, CurrencyRow[]>();
  for (const row of rows) {
    const existing = rowsByCustomer.get(row.customer_id) ?? [];
    existing.push(row);
    rowsByCustomer.set(row.customer_id, existing);
  }

  const balancesByCustomer = new Map<number, CustomerBalances>();
  for (const [customerId, customerRows] of rowsByCustomer) {
    balancesByCustomer.set(customerId, buildCustomerBalances(customerRows));
  }

  return balancesByCustomer;
};

export const getLedgerData = async (
  db: SQLiteDatabase,
): Promise<CustomerSummary[]> => {
  try {
    const customers = await db.getAllAsync<{ id: number; name: string }>(
      `SELECT id, name FROM customers ORDER BY name ASC`,
    );
    const balances = await getBalancesByCustomer(
      db,
      customers.map((c) => c.id),
    );

    return customers.map((customer) => ({
      ...customer,
      ...(balances.get(customer.id) ?? EMPTY_BALANCES),
    }));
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
    const customer = await db.getFirstAsync<{ id: number; name: string }>(
      `SELECT id, name FROM customers WHERE id = ?`,
      [customerId],
    );
    if (!customer) return null;

    const balances = await getBalancesByCustomer(db, [customerId]);

    const transactions = await db.getAllAsync<
      Omit<Transaction, "formatted_date">
    >(
      `
      SELECT id, type, amount, currency, created_at, description
      FROM transactions
      WHERE customer_id = ?
      ORDER BY created_at DESC
      `,
      [customerId],
    );

    return {
      ...customer,
      ...(balances.get(customerId) ?? EMPTY_BALANCES),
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
  currency: string,
  description?: string | null,
) => {
  try {
    const now = Math.floor(Date.now() / 1000);

    // Amount is always stored positive — `type` alone carries debt vs.
    // payment, matching dashboardService's convention. (Previously this
    // negated payment amounts before storing, which the dashboard's totals
    // never accounted for.)
    await db.runAsync(
      `INSERT INTO transactions (customer_id, type, amount, currency, created_at, updated_at, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [customerId, type, amount, currency, now, now, description || null],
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
    await db.withExclusiveTransactionAsync(async (txn) => {
      await txn.runAsync("DELETE FROM transactions WHERE customer_id = ?", [
        customerId,
      ]);
      await txn.runAsync("DELETE FROM customers WHERE id = ?", [customerId]);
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
    const customers = await db.getAllAsync<{ id: number; name: string }>(
      `SELECT id, name FROM customers WHERE name LIKE ? ORDER BY name ASC`,
      [`%${searchTerm}%`],
    );
    const balances = await getBalancesByCustomer(
      db,
      customers.map((c) => c.id),
    );

    return customers.map((customer) => ({
      ...customer,
      ...(balances.get(customer.id) ?? EMPTY_BALANCES),
    }));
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

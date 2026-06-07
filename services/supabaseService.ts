import { supabase } from "../config/supabase";

// ─── Types ───────────────────────────────────────────────────────────────────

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
  transactions: TransactionRow[];
};

export type TransactionRow = {
  id: number;
  type: "debt" | "payment";
  amount: number;
  created_at: string;
};

export type DashboardSummary = {
  total_debts: number;
  total_payments: number;
  net_balance: number;
  customers_count: number;
  transactions_count: number;
};

export type RecentTransaction = {
  id: number;
  customer_id: number;
  customer_name: string;
  type: "debt" | "payment";
  amount: number;
  created_at: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const getUserId = async (): Promise<string> => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
};

// ─── Ledger ──────────────────────────────────────────────────────────────────

export const getLedgerData = async (): Promise<CustomerSummary[]> => {
  const userId = await getUserId();

  const { data: customers, error: custErr } = await supabase
    .from("customers")
    .select("id, name")
    .eq("user_id", userId)
    .is("deleted_at", null)
    .order("name");

  if (custErr) throw custErr;
  if (!customers?.length) return [];

  // Get balances via transactions
  const { data: balances, error: balErr } = await supabase.rpc(
    "get_customer_balances",
    { p_user_id: userId },
  );

  if (balErr) throw balErr;

  const balanceMap = new Map(
    (balances || []).map((b: { customer_id: number; balance: number }) => [
      b.customer_id,
      b.balance,
    ]),
  );

  return customers.map((c) => ({
    id: c.id,
    name: c.name,
    balance: (balanceMap.get(c.id) as number) || 0,
  }));
};

export const getCustomerDetails = async (
  customerId: number,
): Promise<CustomerDetails | null> => {
  const userId = await getUserId();

  const { data: customer, error: custErr } = await supabase
    .from("customers")
    .select("id, name")
    .eq("id", customerId)
    .eq("user_id", userId)
    .is("deleted_at", null)
    .single();

  if (custErr || !customer) return null;

  const { data: transactions, error: txErr } = await supabase
    .from("transactions")
    .select("id, type, amount, created_at")
    .eq("customer_id", customerId)
    .eq("user_id", userId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (txErr) throw txErr;

  const txList = transactions || [];
  const total_debts = txList
    .filter((t) => t.type === "debt")
    .reduce((sum, t) => sum + t.amount, 0);
  const total_payments = txList
    .filter((t) => t.type === "payment")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return {
    id: customer.id,
    name: customer.name,
    balance: txList.reduce((sum, t) => sum + t.amount, 0),
    total_debts,
    total_payments,
    transactions: txList,
  };
};

// ─── Transactions ────────────────────────────────────────────────────────────

export const addTransaction = async (
  name: string,
  amount: number,
  type: "debt" | "payment",
): Promise<{ success: boolean }> => {
  const userId = await getUserId();
  const signedAmount = type === "debt" ? amount : -amount;

  // Check if customer exists (including soft-deleted)
  const { data: existing } = await supabase
    .from("customers")
    .select("id, deleted_at")
    .eq("user_id", userId)
    .eq("name", name)
    .maybeSingle();

  let customerId: number;

  if (existing) {
    customerId = existing.id;
    if (existing.deleted_at !== null) {
      // Revive soft-deleted customer
      await supabase
        .from("customers")
        .update({ deleted_at: null })
        .eq("id", customerId);
    }
  } else {
    // Create new customer
    const { data: newCustomer, error } = await supabase
      .from("customers")
      .insert({ user_id: userId, name })
      .select("id")
      .single();

    if (error) throw error;
    customerId = newCustomer.id;
  }

  // Insert transaction
  const { error: txErr } = await supabase.from("transactions").insert({
    customer_id: customerId,
    user_id: userId,
    type,
    amount: signedAmount,
  });

  if (txErr) throw txErr;
  return { success: true };
};

export const addCustomerTransaction = async (
  customerId: number,
  amount: number,
  type: "debt" | "payment",
): Promise<{ success: boolean }> => {
  const userId = await getUserId();
  const signedAmount = type === "debt" ? amount : -amount;

  const { error } = await supabase.from("transactions").insert({
    customer_id: customerId,
    user_id: userId,
    type,
    amount: signedAmount,
  });

  if (error) throw error;
  return { success: true };
};

// ─── Soft Delete ─────────────────────────────────────────────────────────────

export const deleteTransaction = async (
  transactionId: number,
): Promise<{ success: boolean }> => {
  const userId = await getUserId();

  const { error } = await supabase
    .from("transactions")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", transactionId)
    .eq("user_id", userId);

  if (error) throw error;
  return { success: true };
};

export const deleteCustomer = async (
  customerId: number,
): Promise<{ success: boolean }> => {
  const userId = await getUserId();
  const now = new Date().toISOString();

  // Soft delete transactions
  await supabase
    .from("transactions")
    .update({ deleted_at: now })
    .eq("customer_id", customerId)
    .eq("user_id", userId)
    .is("deleted_at", null);

  // Soft delete customer
  const { error } = await supabase
    .from("customers")
    .update({ deleted_at: now })
    .eq("id", customerId)
    .eq("user_id", userId);

  if (error) throw error;
  return { success: true };
};

// ─── Hard Delete ─────────────────────────────────────────────────────────────

export const hardDeleteTransaction = async (
  transactionId: number,
): Promise<{ success: boolean }> => {
  const userId = await getUserId();

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", transactionId)
    .eq("user_id", userId);

  if (error) throw error;
  return { success: true };
};

export const hardDeleteCustomer = async (
  customerId: number,
): Promise<{ success: boolean }> => {
  const userId = await getUserId();

  // Delete transactions first (cascade should handle it, but be explicit)
  await supabase
    .from("transactions")
    .delete()
    .eq("customer_id", customerId)
    .eq("user_id", userId);

  const { error } = await supabase
    .from("customers")
    .delete()
    .eq("id", customerId)
    .eq("user_id", userId);

  if (error) throw error;
  return { success: true };
};

// ─── Dashboard ───────────────────────────────────────────────────────────────

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const userId = await getUserId();

  const { data: txData, error: txErr } = await supabase
    .from("transactions")
    .select("type, amount")
    .eq("user_id", userId)
    .is("deleted_at", null);

  if (txErr) throw txErr;

  const txList = txData || [];
  const total_debts = txList
    .filter((t) => t.type === "debt")
    .reduce((sum, t) => sum + t.amount, 0);
  const total_payments = txList
    .filter((t) => t.type === "payment")
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const { count: customers_count } = await supabase
    .from("customers")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("deleted_at", null);

  return {
    total_debts,
    total_payments,
    net_balance: total_debts - total_payments,
    customers_count: customers_count || 0,
    transactions_count: txList.length,
  };
};

export const getRecentTransactions = async (
  limit: number = 5,
): Promise<RecentTransaction[]> => {
  const userId = await getUserId();

  const { data, error } = await supabase
    .from("transactions")
    .select(
      `
      id,
      customer_id,
      customers!inner(name),
      type,
      amount,
      created_at
    `,
    )
    .eq("user_id", userId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return (data || []).map((t: any) => ({
    id: t.id,
    customer_id: t.customer_id,
    customer_name: t.customers.name,
    type: t.type,
    amount: t.amount,
    created_at: t.created_at,
  }));
};

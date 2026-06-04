import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import {
  getDashboardSummary,
  getRecentTransactions,
} from "../../services/dashboardService";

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

export const useDashboard = () => {
  const db = useSQLiteContext();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary>({
    total_debts: 0,
    total_payments: 0,
    net_balance: 0,
    customers_count: 0,
    transactions_count: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<
    RecentTransaction[]
  >([]);

  const loadData = useCallback(async () => {
    try {
      const [summaryData, transactionsData] = await Promise.all([
        getDashboardSummary(db),
        getRecentTransactions(db, 5),
      ]);
      setSummary(summaryData);
      setRecentTransactions(transactionsData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, [db]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // Get summary totals
  const getTotalDebts = useCallback(() => summary.total_debts, [summary]);
  const getTotalPayments = useCallback(() => summary.total_payments, [summary]);
  const getNetBalance = useCallback(() => summary.net_balance, [summary]);
  const getCustomersCount = useCallback(
    () => summary.customers_count,
    [summary],
  );
  const getTransactionsCount = useCallback(
    () => summary.transactions_count,
    [summary],
  );

  // Get recent transactions
  const getRecentTransactionsList = useCallback(
    () => recentTransactions,
    [recentTransactions],
  );

  // Get balance status
  const getBalanceStatus = useCallback(() => {
    if (summary.net_balance > 0) return "debtor";
    if (summary.net_balance < 0) return "creditor";
    return "balanced";
  }, [summary.net_balance]);

  // Calculate percentage change (for future analytics)
  const getDebtToPaymentRatio = useCallback(() => {
    if (summary.total_payments === 0) return 100;
    return (summary.total_debts / summary.total_payments) * 100;
  }, [summary.total_debts, summary.total_payments]);

  return {
    // State
    loading,
    refreshing,
    summary,
    recentTransactions,

    // Functions
    loadData,
    onRefresh,

    // Getters
    getTotalDebts,
    getTotalPayments,
    getNetBalance,
    getCustomersCount,
    getTransactionsCount,
    getRecentTransactionsList,
    getBalanceStatus,
    getDebtToPaymentRatio,
  };
};

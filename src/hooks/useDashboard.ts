import {
  DashboardSummary,
  RecentTransaction,
  getDashboardSummary,
  getRecentTransactions,
} from "@/services/dashboardService";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";

const EMPTY_SUMMARY: DashboardSummary = {
  totals_by_currency: {},
  active_currencies: [],
  customers_count: 0,
  transactions_count: 0,
};

export const useDashboard = () => {
  const db = useSQLiteContext();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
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

  return {
    loading,
    refreshing,
    summary,
    recentTransactions,
    loadData,
    onRefresh,
  };
};

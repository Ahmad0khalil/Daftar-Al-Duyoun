import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SafeScreen } from "@/components/common/SafeScreen";
import { CurrencyBalancesSection } from "@/components/dashboard/CurrencyBalancesSection";
import { StatCard } from "@/components/stats/StatCard";
import { TransactionCard } from "@/components/transactions/TransactionCard";
import {
  borderRadius,
  colors,
  getTypography,
  spacing,
} from "@/constants/theme";
import { useLanguage } from "@/context/LanguageContext";
import { useDashboard } from "@/hooks/useDashboard";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Dashboard() {
  const router = useRouter();
  const { t, isRTL } = useLanguage();
  const typography = getTypography(isRTL);

  const {
    loading,
    refreshing,
    summary,
    recentTransactions,
    loadData,
    onRefresh,
  } = useDashboard();

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  if (loading && !refreshing) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <SafeScreen style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Branded Header */}
        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 100, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            <View style={styles.headerTextContainer}>
              <Text
                style={[
                  styles.headerTitle,
                  typography.h1,
                  styles.headerTitleWhite,
                ]}
              >
                {t("app_name")}
              </Text>
              <Text style={styles.headerSubtitle}>{t("welcome")}</Text>
            </View>
            <View style={styles.headerIcon}>
              <Ionicons name="book-outline" size={28} color={colors.white} />
            </View>
          </View>
        </LinearGradient>

        {/* One simple card per currency, stacked top to bottom —
            nothing to switch or swipe, everything visible at once */}
        <CurrencyBalancesSection
          activeCurrencies={summary.active_currencies}
          totalsByCurrency={summary.totals_by_currency}
        />

        {/* Customer & transaction counts apply across all currencies,
            so they're shown once, not duplicated per currency card */}
        <View style={styles.overviewRow}>
          <StatCard
            title={t("customers_count")}
            value={summary.customers_count.toString()}
            icon="people-outline"
            color={colors.primary}
            style={styles.overviewStat}
          />
          <StatCard
            title={t("transactions_count")}
            value={summary.transactions_count.toString()}
            icon="document-text-outline"
            color={colors.secondary}
            style={styles.overviewStat}
          />
        </View>

        {/* Primary CTA */}
        <View style={styles.ctaContainer}>
          <Button
            title={t("new_transaction")}
            onPress={() => router.push("/add-transaction")}
            variant="primary"
            size="large"
            icon={
              <Ionicons
                name="add-circle-outline"
                size={22}
                color={colors.white}
              />
            }
            style={styles.primaryCta}
          />
          <TouchableOpacity
            style={styles.secondaryLink}
            onPress={() => router.navigate("/(tabs)/ledger")}
          >
            <Ionicons name="people-outline" size={18} color={colors.primary} />
            <Text style={styles.secondaryLinkText}>{t("view_customers")}</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        {recentTransactions.length > 0 ? (
          <View style={styles.recentSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {t("recent_transactions")}
              </Text>
              <TouchableOpacity
                onPress={() => router.navigate("/(tabs)/ledger")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.viewAllText}>{t("view_customers")}</Text>
              </TouchableOpacity>
            </View>

            {recentTransactions.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                transaction={{
                  ...transaction,
                  customer_name: transaction.customer_name,
                }}
                showCustomerName={true}
                onPress={() =>
                  router.push({
                    pathname: "/(tabs)/ledger/[id]",
                    params: { id: String(transaction.customer_id) },
                  })
                }
              />
            ))}
          </View>
        ) : (
          <EmptyState
            title={t("no_transactions")}
            message={t("start_add_transaction")}
            icon="document-text-outline"
            buttonText={t("new_transaction")}
            onButtonPress={() => router.push("/add-transaction")}
          />
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: spacing.xxxl,
  },
  headerGradient: {
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerTextContainer: {
    flex: 1,
    marginEnd: spacing.md,
  },
  headerTitle: {
    marginBottom: 4,
  },
  headerTitleWhite: {
    color: colors.white,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  overviewRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  overviewStat: {
    flex: 1,
  },
  ctaContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    alignItems: "center",
  },
  primaryCta: {
    width: "100%",
    minHeight: 52,
  },
  secondaryLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  secondaryLinkText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
  },
  recentSection: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.dark,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  viewAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
  },
});

import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SafeScreen } from "@/components/common/SafeScreen";
import { StatCard } from "@/components/stats/StatCard";
import { TransactionCard } from "@/components/transactions/TransactionCard";
import {
  borderRadius,
  colors,
  getTypography,
  spacing,
} from "@/constants/theme";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { useDashboard } from "@/hooks/useDashboard";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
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
  const { format: formatCurrency } = useCurrency();
  const typography = getTypography(isRTL);
  const detailsTextDirection = {
    textAlign: isRTL ? "right" : "left",
    writingDirection: isRTL ? "rtl" : "ltr",
  } as const;
  const [showDetails, setShowDetails] = useState(false);

  const {
    loading,
    refreshing,
    summary,
    recentTransactions,
    loadData,
    onRefresh,
    getBalanceStatus,
    getDebtToPaymentRatio,
  } = useDashboard();

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const balanceStatus = getBalanceStatus();
  const debtToPaymentRatio = getDebtToPaymentRatio();

  const getStatusColor = () => {
    switch (balanceStatus) {
      case "debtor":
        return colors.danger;
      case "creditor":
        return colors.success;
      default:
        return colors.muted[600];
    }
  };

  const getStatusIcon = () => {
    switch (balanceStatus) {
      case "debtor":
        return "trending-up";
      case "creditor":
        return "trending-down";
      default:
        return "remove-circle-outline";
    }
  };

  const getStatusText = () => {
    switch (balanceStatus) {
      case "debtor":
        return t("debtor");
      case "creditor":
        return t("creditor");
      default:
        return t("balanced");
    }
  };

  if (loading && !refreshing) {
    return (
      <SafeScreen style={styles.container} topBackgroundColor={colors.primary}>
        <LoadingSpinner fullScreen />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen
      style={styles.container}
      edges={["top"]}
      topBackgroundColor={colors.primary}
    >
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
                  {
                    textAlign: isRTL ? "right" : "left",
                    writingDirection: isRTL ? "rtl" : "ltr",
                  },
                ]}
              >
                {t("app_name")}
              </Text>
              <Text
                style={[
                  styles.headerSubtitle,
                  {
                    textAlign: isRTL ? "right" : "left",
                    writingDirection: isRTL ? "rtl" : "ltr",
                  },
                ]}
              >
                {t("welcome")}
              </Text>
            </View>
            <View style={styles.headerIcon}>
              <Ionicons name="book-outline" size={28} color={colors.white} />
            </View>
          </View>

          {/* Main Balance Card — inside header area */}
          <Card variant="elevated" style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>{t("net_balance")}</Text>
            <Text
              style={[styles.balanceAmount, { color: getStatusColor() }]}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {formatCurrency(Math.abs(summary.net_balance))}
            </Text>
            <View
              style={[
                styles.balanceBadge,
                { backgroundColor: `${getStatusColor()}15` },
              ]}
            >
              <Ionicons
                name={getStatusIcon()}
                size={16}
                color={getStatusColor()}
              />
              <Text
                style={[styles.balanceBadgeText, { color: getStatusColor() }]}
              >
                {getStatusText()}
              </Text>
            </View>

            {/* Compact inline summary */}
            <View style={styles.inlineSummary}>
              <View style={styles.inlineItem}>
                <Text style={styles.inlineValue}>
                  {formatCurrency(summary.total_debts)}
                </Text>
                <Text style={styles.inlineLabel}>{t("total_debts")}</Text>
              </View>
              <View style={styles.inlineDivider} />
              <View style={styles.inlineItem}>
                <Text style={[styles.inlineValue, { color: colors.success }]}>
                  {formatCurrency(summary.total_payments)}
                </Text>
                <Text style={styles.inlineLabel}>{t("total_payments")}</Text>
              </View>
              <View style={styles.inlineDivider} />
              <View style={styles.inlineItem}>
                <Text style={styles.inlineValue}>
                  {summary.customers_count}
                </Text>
                <Text style={styles.inlineLabel}>{t("customers_count")}</Text>
              </View>
            </View>
          </Card>
        </LinearGradient>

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

        {/* Collapsible detailed stats */}
        <TouchableOpacity
          style={styles.detailsToggle}
          onPress={() => setShowDetails(!showDetails)}
          activeOpacity={0.7}
        >
          <Text style={styles.detailsToggleText}>
            {showDetails ? t("hide_details") : t("show_details")}
          </Text>
          <Ionicons
            name={showDetails ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.primary}
          />
        </TouchableOpacity>

        {showDetails && (
          <View style={styles.detailsSection}>
            <View style={styles.statsGrid}>
              <StatCard
                title={t("total_debts")}
                value={formatCurrency(summary.total_debts)}
                icon="trending-up"
                color={colors.danger}
              />
              <StatCard
                title={t("total_payments")}
                value={formatCurrency(summary.total_payments)}
                icon="trending-down"
                color={colors.success}
              />
              <StatCard
                title={t("customers_count")}
                value={summary.customers_count.toString()}
                icon="people-outline"
                color={colors.primary}
              />
              <StatCard
                title={t("transactions_count")}
                value={summary.transactions_count.toString()}
                icon="document-text-outline"
                color={colors.secondary}
              />
            </View>

            {summary.total_debts > 0 && summary.total_payments > 0 && (
              <Card variant="elevated" style={styles.ratioCard}>
                <View style={styles.ratioHeader}>
                  <Ionicons
                    name="pie-chart-outline"
                    size={20}
                    color={colors.muted[600]}
                  />
                  <Text style={[styles.ratioTitle, detailsTextDirection]}>
                    {t("debt_payment_ratio")}
                  </Text>
                </View>
                <View style={styles.ratioBar}>
                  <View
                    style={[
                      styles.ratioDebtBar,
                      { flex: Math.min(debtToPaymentRatio, 100) / 100 },
                    ]}
                  />
                  <View
                    style={[
                      styles.ratioPaymentBar,
                      {
                        flex: Math.min(100 - debtToPaymentRatio, 100) / 100,
                      },
                    ]}
                  />
                </View>
                <View style={styles.ratioLabels}>
                  <Text style={[styles.ratioPct, detailsTextDirection, { color: colors.danger }]}>
                    {Math.round(debtToPaymentRatio)}% {t("debts_label")}
                  </Text>
                  <Text style={[styles.ratioPct, detailsTextDirection, { color: colors.success }]}>
                    {Math.round(100 - debtToPaymentRatio)}%{" "}
                    {t("payments_label")}
                  </Text>
                </View>
              </Card>
            )}
          </View>
        )}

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
    direction: "ltr",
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
  balanceCard: {
    marginHorizontal: spacing.md,
    alignItems: "center",
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  balanceLabel: {
    fontSize: 13,
    color: colors.muted[600],
    marginBottom: spacing.xs,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: "700",
    marginBottom: spacing.md,
  },
  balanceBadge: {
    flexDirection: "row",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.round,
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  balanceBadgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  inlineSummary: {
    flexDirection: "row",
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  inlineItem: {
    flex: 1,
    alignItems: "center",
  },
  inlineValue: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.dark,
    marginBottom: 2,
  },
  inlineLabel: {
    fontSize: 10,
    color: colors.muted[600],
    textAlign: "center",
  },
  inlineDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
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
  detailsToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    marginHorizontal: spacing.md,
  },
  detailsToggleText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
  },
  detailsSection: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  ratioCard: {
    padding: spacing.lg,
  },
  ratioHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  ratioTitle: {
    flex: 1,
    direction: "ltr",
    fontSize: 16,
    fontWeight: "600",
  },
  ratioBar: {
    flexDirection: "row",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: colors.muted[200],
    marginBottom: spacing.sm,
  },
  ratioDebtBar: {
    backgroundColor: colors.danger,
  },
  ratioPaymentBar: {
    backgroundColor: colors.success,
  },
  ratioLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  ratioPct: {
    direction: "ltr",
    fontSize: 12,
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

import { Card } from "@/components/common/Card";
import { borderRadius, colors, spacing } from "@/constants/theme";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { CurrencyTotals } from "@/services/dashboardService";
import {
    getCurrencyStatus,
    getDebtRatio,
    getStatusColor,
    getStatusIcon,
} from "@/utils/balanceStatus";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

interface CurrencyBalanceCardProps {
  code: string;
  totals: CurrencyTotals;
}

export function CurrencyBalanceCard({
  code,
  totals,
}: CurrencyBalanceCardProps) {
  const { format: formatCurrency } = useCurrency();
  const { t } = useLanguage();

  const status = getCurrencyStatus(totals.net);
  const statusColor = getStatusColor(status);
  const statusIcon = getStatusIcon(status);
  const ratio = getDebtRatio(totals.debts, totals.payments);
  const showRatioBar = totals.debts > 0 && totals.payments > 0;

  return (
    <Card variant="elevated" style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.code}>{code}</Text>
        <View style={[styles.badge, { backgroundColor: `${statusColor}15` }]}>
          <Ionicons name={statusIcon} size={14} color={statusColor} />
          <Text style={[styles.badgeText, { color: statusColor }]}>
            {t(status)}
          </Text>
        </View>
      </View>

      <Text
        style={[styles.amount, { color: statusColor }]}
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {formatCurrency(Math.abs(totals.net), code)}
      </Text>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>
            {formatCurrency(totals.debts, code)}
          </Text>
          <Text style={styles.summaryLabel}>{t("total_debts")}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: colors.success }]}>
            {formatCurrency(totals.payments, code)}
          </Text>
          <Text style={styles.summaryLabel}>{t("total_payments")}</Text>
        </View>
      </View>

      {showRatioBar && (
        <View style={styles.ratioBar}>
          <View style={[styles.ratioDebt, { flex: ratio / 100 }]} />
          <View style={[styles.ratioPayment, { flex: (100 - ratio) / 100 }]} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: spacing.sm,
  },
  code: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.muted[600],
    letterSpacing: 0.5,
  },
  badge: {
    flexDirection: "row",
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.round,
    alignItems: "center",
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  amount: {
    fontSize: 36,
    fontWeight: "700",
    marginBottom: spacing.md,
  },
  summary: {
    flexDirection: "row",
    width: "100%",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.dark,
    marginBottom: 2,
  },
  summaryLabel: {
    fontSize: 10,
    color: colors.muted[600],
    textAlign: "center",
  },
  divider: {
    width: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  ratioBar: {
    flexDirection: "row",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: colors.muted[200],
    width: "100%",
    marginTop: spacing.md,
  },
  ratioDebt: {
    backgroundColor: colors.danger,
  },
  ratioPayment: {
    backgroundColor: colors.success,
  },
});

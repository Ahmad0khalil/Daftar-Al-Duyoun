import { Card } from "@/components/common/Card";
import { colors, spacing } from "@/constants/theme";
import { useLanguage } from "@/context/LanguageContext";
import { CurrencyTotals } from "@/services/dashboardService";
import { Ionicons } from "@expo/vector-icons";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { CurrencyBalanceCard } from "./CurrencyBalanceCard";

interface CurrencyBalancesSectionProps {
  activeCurrencies: string[];
  totalsByCurrency: Record<string, CurrencyTotals>;
  // Overrides the wrapper's default negative top margin, which is meant
  // to let the first card overlap a gradient header (as on the dashboard).
  // Screens without that header can pass e.g. { marginTop: spacing.md }.
  style?: StyleProp<ViewStyle>;
}

export function CurrencyBalancesSection({
  activeCurrencies,
  totalsByCurrency,
  style,
}: CurrencyBalancesSectionProps) {
  const { t } = useLanguage();

  if (activeCurrencies.length === 0) {
    return (
      <View style={[styles.section, style]}>
        <Card variant="elevated" style={styles.emptyCard}>
          <Ionicons name="wallet-outline" size={28} color={colors.muted[400]} />
          <Text style={styles.emptyText}>{t("no_transactions")}</Text>
        </Card>
      </View>
    );
  }

  return (
    <View style={[styles.section, style]}>
      {activeCurrencies.map((code) => (
        <CurrencyBalanceCard
          key={code}
          code={code}
          totals={totalsByCurrency[code]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: -spacing.lg,
    paddingHorizontal: spacing.md,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyText: {
    fontSize: 14,
    color: colors.muted[600],
    textAlign: "center",
  },
});

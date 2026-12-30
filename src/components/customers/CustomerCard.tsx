import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { CurrencyTotals } from "@/services/dashboardService";
import {
  getCurrencyStatus,
  getStatusColor,
  getStatusIcon,
} from "@/utils/balanceStatus";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  borderRadius,
  colors,
  shadows,
  spacing,
  typography,
} from "../../constants/theme";

interface CustomerCardProps {
  name: string;
  activeCurrencies: string[];
  totalsByCurrency: Record<string, CurrencyTotals>;
  onPress: () => void;
  onLongPress?: () => void;
  showBalance?: boolean;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  name,
  activeCurrencies,
  totalsByCurrency,
  onPress,
  onLongPress,
  showBalance = true,
}) => {
  const { format: formatCurrency } = useCurrency();
  const { t, isRTL } = useLanguage();

  const getAvatarColor = () => {
    const palette = [
      colors.primary,
      colors.secondary,
      colors.success,
      colors.warning,
      colors.danger,
    ];
    return palette[name.length % palette.length];
  };

  const renderSubtitle = () => {
    if (!showBalance) return null;

    if (activeCurrencies.length === 0) {
      return (
        <View style={styles.badge}>
          <Ionicons
            name="remove-circle-outline"
            size={12}
            color={colors.muted[600]}
          />
          <Text style={[styles.badgeText, { color: colors.muted[600] }]}>
            {t("balanced")}
          </Text>
        </View>
      );
    }

    if (activeCurrencies.length === 1) {
      const totals = totalsByCurrency[activeCurrencies[0]];
      if (!totals) return null;
      const status = getCurrencyStatus(totals.net);
      const statusColor = getStatusColor(status);
      return (
        <View style={styles.badge}>
          <Ionicons
            name={getStatusIcon(status)}
            size={12}
            color={statusColor}
          />
          <Text style={[styles.badgeText, { color: statusColor }]}>
            {t(status)}
          </Text>
        </View>
      );
    }

    return (
      <Text style={styles.multiCurrencyText}>
        {activeCurrencies.join(" · ")}
      </Text>
    );
  };

  const renderBalanceLines = () => {
    if (activeCurrencies.length === 0) {
      return (
        <Text style={[styles.balanceAmount, { color: colors.muted[600] }]}>
          {formatCurrency(0)}
        </Text>
      );
    }

    return activeCurrencies.map((code) => {
      const totals = totalsByCurrency[code];
      if (!totals) return null;

      const statusColor = getStatusColor(getCurrencyStatus(totals.net));

      return (
        <Text key={code} style={[styles.balanceAmount, { color: statusColor }]}>
          {formatCurrency(Math.abs(totals.net), code)}
        </Text>
      );
    });
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.startSection}>
        <View style={[styles.avatar, { backgroundColor: getAvatarColor() }]}>
          <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {renderSubtitle()}
        </View>
      </View>

      {showBalance && (
        <View style={styles.endSection}>
          <View style={styles.balanceLines}>{renderBalanceLines()}</View>
          <Ionicons
            name={isRTL ? "chevron-back" : "chevron-forward"}
            size={20}
            color={colors.gray}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    ...shadows.small,
  },
  startSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: spacing.md,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: "700",
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.body,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  multiCurrencyText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.muted[600],
  },
  endSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  balanceLines: {
    alignItems: "flex-end",
    gap: 2,
  },
  balanceAmount: {
    fontSize: 15,
    fontWeight: "700",
  },
});

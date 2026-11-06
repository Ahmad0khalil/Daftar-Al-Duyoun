import {
  borderRadius,
  colors,
  shadows,
  spacing,
  typography,
} from "@/constants/theme";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatDate } from "@/utils/formatters";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Transaction {
  id: number;
  customer_id?: number;
  customer_name?: string;
  type: "debt" | "payment";
  amount: number;
  description?: string;
  created_at: number;
}

interface TransactionCardProps {
  transaction: Transaction;
  showCustomerName?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  onDelete?: () => void;
  compact?: boolean;
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  showCustomerName = true,
  onPress,
  onLongPress,
  onDelete,
  compact = false,
}) => {
  const { format: formatCurrency } = useCurrency();
  const { t, isRTL } = useLanguage();
  const dateLocale = isRTL ? "ar-EG" : "en-US";

  const isDebt = transaction.type === "debt";
  const color = isDebt ? colors.danger : colors.success;
  const icon = isDebt ? "arrow-up" : "arrow-down";
  const sign = isDebt ? "+" : "-";

  if (compact) {
    return (
      <TouchableOpacity
        style={styles.compactContainer}
        onPress={onPress}
        onLongPress={onLongPress}
        activeOpacity={0.7}
      >
        <View style={[styles.compactIcon, { backgroundColor: `${color}15` }]}>
          <Ionicons name={icon} size={16} color={color} />
        </View>
        <View style={styles.compactContent}>
          <Text style={styles.compactAmount} numberOfLines={1}>
            {sign}
            {formatCurrency(Math.abs(transaction.amount))}
          </Text>
          <Text style={styles.compactDate}>
            {formatDate(transaction.created_at, dateLocale)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
          <Ionicons name={icon} size={24} color={color} />
        </View>
        <View style={styles.infoContainer}>
          {showCustomerName && transaction.customer_name && (
            <Text
              style={[
                styles.customerName,
                {
                  textAlign: isRTL ? "right" : "left",
                  writingDirection: isRTL ? "rtl" : "ltr",
                },
              ]}
              numberOfLines={1}
            >
              {transaction.customer_name}
            </Text>
          )}
          {transaction.description && (
            <Text
              style={[
                styles.compactDescription,
                {
                  textAlign: isRTL ? "right" : "left",
                  writingDirection: isRTL ? "rtl" : "ltr",
                },
              ]}
              numberOfLines={2}
            >
              {transaction.description}
            </Text>
          )}
          <View
            style={[
              styles.detailsContainer,
              { direction: isRTL ? "rtl" : "ltr" },
            ]}
          >
            <Text
              style={[
                styles.type,
                { writingDirection: isRTL ? "rtl" : "ltr" },
              ]}
            >
              {isDebt ? t("debt") : t("payment")}
            </Text>
            <Text
              style={[
                styles.date,
                { writingDirection: isRTL ? "rtl" : "ltr" },
              ]}
            >
              {formatDate(transaction.created_at, dateLocale)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.rightSection}>
        <Text style={[styles.amount, { color }]}>
          {sign}
          {formatCurrency(Math.abs(transaction.amount))}
        </Text>
        {onDelete && (
          <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
            <Ionicons name="trash-outline" size={20} color={colors.gray} />
          </TouchableOpacity>
        )}
      </View>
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
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  infoContainer: {
    flex: 1,
    direction: "ltr",
  },
  customerName: {
    ...typography.body,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  detailsContainer: {
    flexDirection: "row",
    gap: spacing.md,
  },
  type: {
    ...typography.caption,
    fontWeight: "500",
  },
  date: {
    ...typography.caption,
    color: colors.gray,
  },
  rightSection: {
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  amount: {
    ...typography.h4,
    fontWeight: "700",
  },
  deleteButton: {
    padding: spacing.xs,
  },
  compactContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.sm,
  },
  compactIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  compactContent: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  compactAmount: {
    ...typography.caption,
    fontWeight: "600",
  },
  compactDate: {
    ...typography.caption,
    color: colors.gray,
  },
  compactDescription: {
    ...typography.caption,
    color: colors.gray,
  },
});

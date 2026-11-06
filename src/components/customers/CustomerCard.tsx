import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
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
  id: number;
  name: string;
  balance: number;
  onPress: () => void;
  onLongPress?: () => void;
  showBalance?: boolean;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  id,
  name,
  balance,
  onPress,
  onLongPress,
  showBalance = true,
}) => {
  const { format: formatCurrency } = useCurrency();
  const { t, isRTL } = useLanguage();

  const isDebtor = balance > 0;
  const isCreditor = balance < 0;
  const balanceColor = isDebtor
    ? colors.danger
    : isCreditor
      ? colors.success
      : colors.gray;
  const balanceIcon = isDebtor
    ? "trending-up"
    : isCreditor
      ? "trending-down"
      : "remove-circle-outline";
  const balanceText = isDebtor
    ? t("debtor")
    : isCreditor
      ? t("creditor")
      : t("balanced");

  const getAvatarColor = () => {
    const colorsList = [
      colors.primary,
      colors.secondary,
      colors.success,
      colors.warning,
      colors.danger,
    ];
    return colorsList[name.length % colorsList.length];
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
          <Text style={styles.avatarText}>
            {name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.info}>
          <Text
            style={[
              styles.name,
              {
                textAlign: isRTL ? "right" : "left",
                writingDirection: isRTL ? "rtl" : "ltr",
              },
            ]}
            numberOfLines={1}
          >
            {name}
          </Text>
          {showBalance && (
            <View
              style={[styles.badge, { direction: isRTL ? "rtl" : "ltr" }]}
            >
              <Ionicons name={balanceIcon} size={12} color={balanceColor} />
              <Text
                style={[
                  styles.badgeText,
                  {
                    color: balanceColor,
                    writingDirection: isRTL ? "rtl" : "ltr",
                  },
                ]}
              >
                {balanceText}
              </Text>
            </View>
          )}
        </View>
      </View>

      {showBalance && (
        <View style={styles.endSection}>
          <Text style={[styles.balance, { color: balanceColor }]}>
            {formatCurrency(Math.abs(balance))}
          </Text>
          {/* chevron is the only thing that needs manual RTL handling */}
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
    flexDirection: "row", // auto-flipped by direction prop
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    ...shadows.small,
  },
  startSection: {
    flexDirection: "row", // auto-flipped by direction prop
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
    direction: "ltr",
  },
  name: {
    ...typography.body,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  badge: {
    flexDirection: "row", // auto-flipped by direction prop
    alignItems: "center",
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  endSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  balance: {
    ...typography.h4,
    fontWeight: "700",
  },
});
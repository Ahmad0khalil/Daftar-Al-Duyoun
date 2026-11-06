import { borderRadius, colors, shadows, spacing } from "@/constants/theme";
import { useLanguage } from "@/context/LanguageContext";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  trend?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
  trend,
}) => {
  const { isRTL } = useLanguage();
  const textDirection = {
    textAlign: isRTL ? "right" : "left",
    writingDirection: isRTL ? "rtl" : "ltr",
  } as const;

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.value, textDirection]} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        <Text style={[styles.title, textDirection]} numberOfLines={1}>
          {title}
        </Text>
        {trend !== undefined && (
          <View style={[styles.trend, { direction: isRTL ? "rtl" : "ltr" }]}>
            <Ionicons
              name={trend >= 0 ? "trending-up" : "trending-down"}
              size={12}
              color={trend >= 0 ? colors.success : colors.danger}
            />
            <Text
              style={[
                styles.trendText,
                { color: trend >= 0 ? colors.success : colors.danger },
              ]}
            >
              {Math.abs(trend)}%
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "48%", // Fixed width for 2-column grid
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    paddingVertical: spacing.md,
    alignItems: "flex-start",
    gap: spacing.sm,
    ...shadows.small,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  content: {
    width: "100%",
    direction: "ltr",
  },
  value: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 2,
  },
  title: {
    fontSize: 12,
    color: colors.muted[600],
    fontWeight: "500",
  },
  trend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 4,
  },
  trendText: {
    fontSize: 11,
    fontWeight: "600",
  },
});

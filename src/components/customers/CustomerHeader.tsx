import { colors, spacing, typography } from "@/constants/theme";
import { useLanguage } from "@/context/LanguageContext";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CustomerHeaderProps {
  customerName: string;
  onDelete?: () => void;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  customerName,
  onDelete,
}) => {
  const { t, isRTL } = useLanguage();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
        <Ionicons
          name={isRTL ? "arrow-forward" : "arrow-back"}
          size={24}
          color={colors.dark}
        />
      </TouchableOpacity>
      <Text
        style={[styles.title, { writingDirection: isRTL ? "rtl" : "ltr" }]}
        numberOfLines={1}
      >
        {customerName}
      </Text>
      {onDelete && (
        <TouchableOpacity onPress={onDelete} style={styles.iconButton}>
          <Ionicons name="trash-outline" size={24} color={colors.danger} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconButton: {
    padding: spacing.sm,
  },
  title: {
    ...typography.h3,
    flex: 1,
    textAlign: "center",
  },
});

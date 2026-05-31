import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useLanguage } from "../../../context/LanguageContext";
import { colors, shadows, spacing } from "../../constants/theme";

interface ShareButtonProps {
  onPress: () => void;
  variant?: "whatsapp" | "share" | "copy";
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  onPress,
  variant = "whatsapp",
}) => {
  const { t } = useLanguage();

  const getButtonConfig = () => {
    switch (variant) {
      case "whatsapp":
        return {
          icon: "logo-whatsapp" as const,
          color: "#25D366",
          backgroundColor: "#25D36615",
          label: t("share_whatsapp"),
        };
      case "share":
        return {
          icon: "share-outline" as const,
          color: colors.primary,
          backgroundColor: `${colors.primary}15`,
          label: t("share_share"),
        };
      case "copy":
        return {
          icon: "copy-outline" as const,
          color: colors.secondary,
          backgroundColor: `${colors.secondary}15`,
          label: t("share_copy"),
        };
    }
  };

  const config = getButtonConfig();

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: config.backgroundColor }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={config.icon} size={20} color={config.color} />
      <Text style={[styles.label, { color: config.color }]}>
        {config.label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    ...shadows.small,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
});

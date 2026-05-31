import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, TouchableOpacity } from "react-native";
import { useLanguage } from "../../context/LanguageContext";
import { colors, shadows, spacing } from "../constants/theme";

interface FloatingButtonProps {
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}

export const FloatingButton: React.FC<FloatingButtonProps> = ({
  onPress,
  icon = "add",
}) => {
  const { isRTL } = useLanguage();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isRTL ? styles.buttonLeft : styles.buttonRight,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Ionicons name={icon} size={28} color={colors.white} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    ...shadows.large,
  },
  buttonRight: {
    right: spacing.xl,
  },
  buttonLeft: {
    left: spacing.xl,
  },
});

import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    ViewStyle,
} from "react-native";
import {
    borderRadius,
    colors,
    spacing,
    typography,
} from "../../constants/theme";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "success" | "danger" | "warning" | "outline" | "ghost";
  size?: "small" | "medium" | "large";
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  icon,
  style,
}) => {
  const getBackgroundColor = () => {
    if (disabled) return colors.gray;
    switch (variant) {
      case "primary":
        return colors.primary;
      case "success":
        return colors.success;
      case "danger":
        return colors.danger;
      case "warning":
        return colors.warning;
      case "outline":
      case "ghost":
        return "transparent";
      default:
        return colors.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.white;
    if (variant === "outline" || variant === "ghost") return colors.primary;
    return colors.white;
  };

  const getPadding = () => {
    switch (size) {
      case "small":
        return { paddingVertical: spacing.sm, paddingHorizontal: spacing.md };
      case "large":
        return { paddingVertical: spacing.lg, paddingHorizontal: spacing.xl };
      default:
        return { paddingVertical: spacing.md, paddingHorizontal: spacing.lg };
    }
  };

  const getBorder = () => {
    if (variant === "outline") {
      return { borderWidth: 1, borderColor: colors.primary };
    }
    return {};
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getPadding(),
        getBorder(),
        { backgroundColor: getBackgroundColor() },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <>
          {icon && icon}
          <Text
            style={[
              styles.text,
              { color: getTextColor() },
              size === "small" && styles.smallText,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  text: {
    ...typography.body,
    fontWeight: "600",
  },
  smallText: {
    fontSize: 14,
  },
});

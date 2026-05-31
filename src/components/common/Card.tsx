import { StyleSheet, View, ViewProps } from "react-native";
import { borderRadius, colors, shadows, spacing } from "../../constants/theme";

interface CardProps extends ViewProps {
  variant?: "default" | "elevated" | "outlined";
  padding?: keyof typeof spacing;
}

export const Card: React.FC<CardProps> = ({
  variant = "default",
  padding = "lg",
  style,
  children,
  ...props
}) => {
  return (
    <View
      style={[
        styles.base,
        styles[variant],
        { padding: spacing[padding] },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
  },
  default: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  elevated: {
    ...shadows.medium,
    borderWidth: 0,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "transparent",
  },
});

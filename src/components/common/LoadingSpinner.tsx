import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useLanguage } from "../../../context/LanguageContext";
import { colors, spacing, typography } from "../../constants/theme";

interface LoadingSpinnerProps {
  fullScreen?: boolean;
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  fullScreen = false,
  message,
}) => {
  const { t } = useLanguage();

  const content = (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      {(message || !message) && (
        <Text style={styles.text}>{message || t("loading")}</Text>
      )}
    </View>
  );

  if (fullScreen) {
    return <View style={styles.fullScreen}>{content}</View>;
  }

  return content;
};

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
  container: {
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  text: {
    ...typography.body,
    color: colors.gray,
    marginTop: spacing.md,
  },
});

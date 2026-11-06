import { currencies, Currency, Language } from "@/config/i18n";
import { colors, spacing, typography } from "@/constants/theme";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { Ionicons } from "@expo/vector-icons";
import {
    I18nManager,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export default function SettingsScreen() {
  const { t, language, setLanguage, isRTL } = useLanguage();
  const { currency, setCurrency, getCurrencyConfig } = useCurrency();
  const titleDirection = {
    textAlign: isRTL ? "right" : "left",
    writingDirection: isRTL ? "rtl" : "ltr",
  } as const;

  const languages: { code: Language; name: string }[] = [
    { code: "ar", name: t("arabic") },
    { code: "en", name: t("english") },
  ];

  const currencyList: Currency[] = ["SYP", "USD", "TRY"];

  const syncRTL = (shouldBeRTL: boolean) => {
    I18nManager.allowRTL(shouldBeRTL);
    I18nManager.forceRTL(shouldBeRTL);
  };
  syncRTL(isRTL);
  return (
    <ScrollView style={styles.container}>
      {/* Language Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, titleDirection]}>{t("language")}</Text>
        <View style={styles.optionsContainer}>
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.optionButton,
                language === lang.code && styles.optionButtonActive,
              ]}
              onPress={() => setLanguage(lang.code)}
            >
              <Text
                style={[
                  styles.optionText,
                  language === lang.code && styles.optionTextActive,
                ]}
              >
                {lang.name}
              </Text>
              {language === lang.code && (
                <Ionicons name="checkmark" size={20} color={colors.white} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Currency Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, titleDirection]}>{t("currency")}</Text>
        <View style={styles.currencyGrid}>
          {currencyList.map((curr) => (
            <TouchableOpacity
              key={curr}
              style={[
                styles.currencyButton,
                currency === curr && styles.currencyButtonActive,
              ]}
              onPress={() => setCurrency(curr)}
            >
              <Text
                style={[
                  styles.currencySymbol,
                  currency === curr && styles.currencySymbolActive,
                ]}
              >
                {currencies[curr].symbol}
              </Text>
              <Text
                style={[
                  styles.currencyName,
                  currency === curr && styles.currencyNameActive,
                ]}
              >
                {isRTL ? currencies[curr].nameAr : currencies[curr].nameEn}
              </Text>
              {currency === curr && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={colors.success}
                  style={styles.currencyCheck}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, titleDirection]}>{t("about")}</Text>
        <View style={styles.aboutCard}>
          <Text style={styles.appName}>دفتر الديون / Debt Ledger</Text>
          <Text style={styles.version}>{t("version")} 1.0.0</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    ...typography.h3,
    direction: "ltr",
    marginBottom: spacing.lg,
  },
  optionsContainer: {
    flexDirection: "row",
    gap: spacing.md,
  },
  optionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    ...typography.body,
    color: colors.dark,
  },
  optionTextActive: {
    color: colors.white,
  },
  currencyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  currencyButton: {
    width: "30%",
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    position: "relative",
  },
  currencyButtonActive: {
    backgroundColor: `${colors.primary}10`,
    borderColor: colors.primary,
    borderWidth: 2,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  currencySymbolActive: {
    color: colors.primary,
  },
  currencyName: {
    fontSize: 12,
    color: colors.gray,
  },
  currencyNameActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  currencyCheck: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
  },
  aboutCard: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: 12,
    alignItems: "center",
  },
  appName: {
    ...typography.h4,
    marginBottom: spacing.sm,
  },
  version: {
    ...typography.caption,
  },
});

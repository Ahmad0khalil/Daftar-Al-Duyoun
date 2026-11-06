import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SafeScreen } from "@/components/common/SafeScreen";
import {
  borderRadius,
  colors,
  shadows,
  spacing,
  typography,
} from "@/constants/theme";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import { addTransaction } from "@/services/transactionService";
import { parseAmount } from "@/utils/formatters";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AddTransactionScreen() {
  const db = useSQLiteContext();
  const { t, isRTL } = useLanguage();
  const { format: formatCurrency, getCurrencyConfig } = useCurrency();
  const { showToast } = useToast();
  const labelDirection = {
    direction: isRTL ? "rtl" : "ltr",
    textAlign: Platform.OS === "web" && isRTL ? "right" : "left",
    writingDirection: isRTL ? "rtl" : "ltr",
  } as const;

  const [customerName, setCustomerName] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"debt" | "payment">("debt");
  const [loading, setLoading] = useState(false);
  const [customerSuggestions, setCustomerSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const currencySymbol = getCurrencyConfig().symbol;

  const handleCustomerNameChange = async (text: string) => {
    setCustomerName(text);
    if (text.length > 1) {
      // Search for existing customers
      try {
        const result = await db.getAllAsync<{ name: string }>(
          "SELECT name FROM customers WHERE name LIKE ? LIMIT 5",
          [`%${text}%`],
        );
        setCustomerSuggestions(result.map((r) => r.name));
        setShowSuggestions(true);
      } catch (error) {
        console.error("Error searching customers:", error);
      }
    } else {
      setCustomerSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const selectCustomer = (name: string) => {
    setCustomerName(name);
    setShowSuggestions(false);
  };

  const validateForm = (): boolean => {
    if (!customerName.trim()) {
      Alert.alert(t("error"), t("enter_customer_name"));
      return false;
    }

    const amountValue = parseAmount(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      Alert.alert(t("error"), t("enter_valid_amount"));
      return false;
    }

    if (amountValue > 999999999) {
      Alert.alert(t("error"), t("amount_too_large"));
      return false;
    }

    // Optional: Add max length validation for description
    if (description && description.length > 255) {
      Alert.alert(t("error"), t("description_too_long"));
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const amountValue = parseAmount(amount);
    setLoading(true);

    try {
      await addTransaction(
        db,
        customerName.trim(),
        amountValue,
        type,
        description || null,
      );
      showToast(
        type === "debt" ? t("debt_added") : t("payment_added"),
        "success",
      );
      router.back();
    } catch (error) {
      console.error("Error adding transaction:", error);
      Alert.alert(t("error"), t("save_transaction_error"));
    } finally {
      setLoading(false);
    }
  };

  const getPlaceholderAmount = () => {
    if (type === "debt") {
      return `0.00 ${currencySymbol} (${t("debt")})`;
    }
    return `0.00 ${currencySymbol} (${t("payment")})`;
  };

  if (loading) {
    return <LoadingSpinner fullScreen message={t("saving")} />;
  }

  return (
    <SafeScreen style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Ionicons
                name={isRTL ? "arrow-forward" : "arrow-back"}
                size={24}
                color={colors.dark}
              />
            </TouchableOpacity>
            <Text
              style={[styles.headerTitle, labelDirection]}
            >
              {t("add_transaction")}
            </Text>
            <View style={styles.placeholder} />
          </View>

          {/* Main Form Card */}
          <Card variant="elevated" style={styles.formCard}>
            {/* Customer Name Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, labelDirection]}>{t("customer_name")}</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[
                    styles.input,
                    { textAlign: isRTL ? "right" : "left" },
                  ]}
                  placeholder={t("enter_customer_placeholder")}
                  placeholderTextColor={colors.gray}
                  value={customerName}
                  onChangeText={handleCustomerNameChange}
                  textAlign={isRTL ? "right" : "left"}
                />
                {customerName.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setCustomerName("")}
                    style={styles.clearButton}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={colors.gray}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* Customer Suggestions */}
              {showSuggestions && customerSuggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  {customerSuggestions.map((suggestion, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.suggestionItem,
                        index === customerSuggestions.length - 1 &&
                          styles.lastSuggestion,
                      ]}
                      onPress={() => selectCustomer(suggestion)}
                    >
                      <Ionicons
                        name="person-outline"
                        size={16}
                        color={colors.primary}
                      />
                      <Text style={styles.suggestionText}>{suggestion}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Amount Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, labelDirection]}>{t("amount")}</Text>
              <View style={styles.amountWrapper}>
                <TextInput
                  style={styles.amountInput}
                  placeholder={getPlaceholderAmount()}
                  placeholderTextColor={colors.gray}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  textAlign="center"
                />
                <Text style={styles.currencySymbol}>{currencySymbol}</Text>
              </View>
              <Text style={styles.amountHint}>{t("amount_hint")}</Text>
            </View>

            {/* Description Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, labelDirection]}>{t("description")}</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    { textAlign: isRTL ? "right" : "left" },
                  ]}
                  placeholder={t("description_placeholder")}
                  placeholderTextColor={colors.gray}
                  value={description}
                  onChangeText={setDescription}
                  textAlign={isRTL ? "right" : "left"}
                  multiline
                  numberOfLines={3}
                  maxLength={255}
                />
                {description.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setDescription("")}
                    style={styles.clearButton}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={colors.gray}
                    />
                  </TouchableOpacity>
                )}
              </View>
              {description.length > 0 && (
                <Text style={styles.descriptionHint}>
                  {description.length}/255 {t("characters")}
                </Text>
              )}
            </View>
            {/* Transaction Type */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, labelDirection]}>{t("transaction_type")}</Text>
              <View style={styles.typeContainer}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    type === "debt" && styles.typeButtonActive,
                  ]}
                  onPress={() => setType("debt")}
                >
                  <Ionicons
                    name="trending-up"
                    size={24}
                    color={type === "debt" ? colors.white : colors.danger}
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      type === "debt" && styles.typeButtonTextActive,
                    ]}
                  >
                    {t("debt")}
                  </Text>
                  {type === "debt" && (
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{t("debtor")}</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    type === "payment" && styles.typeButtonActivePayment,
                  ]}
                  onPress={() => setType("payment")}
                >
                  <Ionicons
                    name="trending-down"
                    size={24}
                    color={type === "payment" ? colors.white : colors.success}
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      type === "payment" && styles.typeButtonTextActive,
                    ]}
                  >
                    {t("payment")}
                  </Text>
                  {type === "payment" && (
                    <View style={[styles.typeBadge, styles.typeBadgePayment]}>
                      <Text style={styles.typeBadgeText}>{t("creditor")}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Info Card */}
            <View style={styles.infoCard}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.infoText}>
                {type === "debt" ? t("debt_info") : t("payment_info")}
              </Text>
            </View>
          </Card>

          {/* Quick Amount Buttons */}
          <View style={styles.quickAmounts}>
            <Text style={[styles.quickAmountsTitle, labelDirection]}>{t("quick_amounts")}</Text>
            <View style={styles.quickAmountsGrid}>
              {[1000, 5000, 10000, 50000, 100000, 500000].map((quickAmount) => (
                <TouchableOpacity
                  key={quickAmount}
                  style={styles.quickAmountButton}
                  onPress={() => setAmount(quickAmount.toString())}
                >
                  <Text style={styles.quickAmountText}>
                    {formatCurrency(quickAmount)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <Button
              title={t("save")}
              onPress={handleSave}
              variant="primary"
              size="large"
              icon={
                <Ionicons name="save-outline" size={20} color={colors.white} />
              }
              style={styles.saveButton}
            />

            <Button
              title={t("cancel")}
              onPress={() => router.back()}
              variant="outline"
              size="large"
              icon={
                <Ionicons
                  name="close-outline"
                  size={20}
                  color={colors.primary}
                />
              }
              style={styles.cancelButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxxl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    ...typography.h3,
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  formCard: {
    margin: spacing.xl,
    padding: spacing.xl,
  },
  inputGroup: {
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.body,
    fontWeight: "600",
    marginBottom: spacing.sm,
    color: colors.dark,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.dark,
  },
  clearButton: {
    padding: spacing.xs,
  },
  suggestionsContainer: {
    marginTop: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  lastSuggestion: {
    borderBottomWidth: 0,
  },
  suggestionText: {
    fontSize: 14,
    color: colors.dark,
  },
  amountWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
  },
  amountInput: {
    flex: 1,
    paddingVertical: spacing.lg,
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
    color: colors.dark,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: spacing.sm,
  },
  amountHint: {
    ...typography.caption,
    color: colors.gray,
    marginTop: spacing.xs,
    textAlign: "center",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: spacing.md,
  },
  descriptionHint: {
    ...typography.caption,
    color: colors.gray,
    marginTop: spacing.xs,
    textAlign: "right",
  },
  typeContainer: {
    flexDirection: "row",
    gap: spacing.md,
  },
  typeButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    backgroundColor: colors.white,
    gap: spacing.sm,
    position: "relative",
  },
  typeButtonActive: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  typeButtonActivePayment: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  typeButtonText: {
    ...typography.body,
    fontWeight: "600",
    color: colors.gray,
  },
  typeButtonTextActive: {
    color: colors.white,
  },
  typeBadge: {
    position: "absolute",
    top: -8,
    right: -8,
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.round,
  },
  typeBadgePayment: {
    backgroundColor: colors.success,
  },
  typeBadgeText: {
    fontSize: 10,
    color: colors.white,
    fontWeight: "600",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: `${colors.primary}10`,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.primary,
    lineHeight: 18,
  },
  quickAmounts: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  quickAmountsTitle: {
    ...typography.caption,
    color: colors.gray,
    marginBottom: spacing.md,
    textAlign: "center",
  },
  quickAmountsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "center",
  },
  quickAmountButton: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.round,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.small,
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.primary,
  },
  actionButtons: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  saveButton: {
    marginBottom: spacing.sm,
  },
  cancelButton: {
    marginBottom: spacing.xl,
  },
});

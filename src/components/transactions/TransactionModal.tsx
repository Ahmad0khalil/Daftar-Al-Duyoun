import { Currency, currencies } from "@/config/i18n";
import { borderRadius, colors, spacing, typography } from "@/constants/theme";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { parseAmount } from "@/utils/money";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Button } from "../common/Button";
import { CurrencySelector } from "../common/CurrencySelector";

interface TransactionModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (
    amount: number,
    type: "debt" | "payment",
    currency: Currency,
    description?: string,
  ) => Promise<void>;
  customerName?: string;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  visible,
  onClose,
  onSubmit,
  customerName,
}) => {
  const { t, isRTL } = useLanguage();
  const { currency: defaultCurrency } = useCurrency();
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<Currency>(defaultCurrency);
  const [type, setType] = useState<"debt" | "payment">("debt");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const currencySymbol = currencies[currency].symbol;

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setType("debt");
    setCurrency(defaultCurrency);
  };

  const handleCurrencyChange = (cur: Currency) => {
    setCurrency(cur);
    setAmount(""); // reset amount when currency changes to avoid confusion
  };

  const handleSubmit = async () => {
    const amountValue = parseAmount(amount);
    if (amountValue === null || amountValue > 999999999) {
      Alert.alert(
        t("error"),
        t(amountValue === null ? "enter_valid_amount" : "amount_too_large"),
      );
      return;
    }

    setLoading(true);
    try {
      await onSubmit(
        amountValue,
        type,
        currency,
        description.trim() || undefined,
      );
      resetForm();
      onClose();
    } catch (error) {
      console.error("Error submitting transaction:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const getPlaceholderAmount = () => {
    if (type === "debt") {
      return `0.00 ${currencySymbol} (${t("debt")})`;
    }
    return `0.00 ${currencySymbol} (${t("payment")})`;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalContainer}>
              <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Header */}
                <View style={styles.header}>
                  <Text style={styles.title}>
                    {customerName
                      ? t("add_transaction_for") + ` ${customerName}`
                      : t("add_transaction")}
                  </Text>
                  <TouchableOpacity
                    onPress={handleClose}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={24} color={colors.dark} />
                  </TouchableOpacity>
                </View>

                {/* Currency Selector — above amount so symbol is always correct */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t("currency")}</Text>
                  <CurrencySelector
                    value={currency}
                    onChange={handleCurrencyChange}
                  />
                </View>

                {/* Amount Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t("amount")}</Text>
                  <View style={styles.amountWrapper}>
                    <TextInput
                      style={styles.amountInput}
                      placeholder={getPlaceholderAmount()}
                      placeholderTextColor={colors.gray}
                      keyboardType="numeric"
                      value={amount}
                      onChangeText={setAmount}
                      textAlign="center"
                      autoFocus
                    />
                    <Text style={styles.currencySymbol}>{currencySymbol}</Text>
                  </View>
                </View>

                {/* Description Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{t("description")}</Text>
                  <View style={styles.descriptionWrapper}>
                    <TextInput
                      style={[
                        styles.descriptionInput,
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
                        style={styles.clearDescriptionButton}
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
                  <Text style={styles.label}>{t("transaction_type")}</Text>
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
                        color={
                          type === "payment" ? colors.white : colors.success
                        }
                      />
                      <Text
                        style={[
                          styles.typeButtonText,
                          type === "payment" && styles.typeButtonTextActive,
                        ]}
                      >
                        {t("payment")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  <Button
                    title={t("save")}
                    onPress={handleSubmit}
                    variant="primary"
                    size="large"
                    loading={loading}
                    icon={
                      <Ionicons
                        name="save-outline"
                        size={20}
                        color={colors.white}
                      />
                    }
                    style={styles.saveButton}
                  />
                  <Button
                    title={t("cancel")}
                    onPress={handleClose}
                    variant="outline"
                    size="large"
                    icon={
                      <Ionicons
                        name="close-outline"
                        size={20}
                        color={colors.primary}
                      />
                    }
                  />
                </View>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: "90%",
    maxWidth: 400,
    maxHeight: "80%",
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h3,
    flex: 1,
  },
  closeButton: {
    padding: spacing.xs,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.body,
    fontWeight: "600",
    marginBottom: spacing.sm,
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
    paddingVertical: spacing.md,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: colors.dark,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: spacing.sm,
  },
  descriptionWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    position: "relative",
  },
  descriptionInput: {
    flex: 1,
    paddingVertical: spacing.md,
    minHeight: 80,
    fontSize: 14,
    color: colors.dark,
    textAlignVertical: "top",
  },
  clearDescriptionButton: {
    padding: spacing.xs,
    position: "absolute",
    right: spacing.sm,
    top: spacing.sm,
  },
  descriptionHint: {
    fontSize: 11,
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
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    backgroundColor: colors.white,
    gap: spacing.sm,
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
  actionButtons: {
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: Platform.OS === "ios" ? spacing.md : 0,
  },
  saveButton: {
    marginBottom: spacing.sm,
  },
});

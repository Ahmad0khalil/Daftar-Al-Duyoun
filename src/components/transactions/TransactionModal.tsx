import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useCurrency } from "../../../context/CurrencyContext";
import { useLanguage } from "../../../context/LanguageContext";
import {
    borderRadius,
    colors,
    shadows,
    spacing,
    typography,
} from "../../constants/theme";
import { Button } from "../common/Button";

interface TransactionModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (amount: number, type: "debt" | "payment") => Promise<void>;
  customerName?: string;
  customerId?: number;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  visible,
  onClose,
  onSubmit,
  customerName,
}) => {
  const { t } = useLanguage();
  const { getCurrencyConfig } = useCurrency();
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"debt" | "payment">("debt");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const amountValue = parseFloat(amount);
    if (isNaN(amountValue) || amountValue <= 0) {
      Alert.alert(t("error"), t("enter_valid_amount"));
      return;
    }

    setLoading(true);
    try {
      await onSubmit(amountValue, type);
      setAmount("");
      setType("debt");
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const currencySymbol = getCurrencyConfig().symbol;

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{t("add_transaction")}</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.gray} />
            </TouchableOpacity>
          </View>

          {customerName && (
            <Text style={styles.customerName}>{customerName}</Text>
          )}

          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === "debt" && styles.typeButtonActive,
              ]}
              onPress={() => setType("debt")}
            >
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

          <View style={styles.amountContainer}>
            <Text style={styles.amountLabel}>{t("amount")}</Text>
            <View style={styles.amountInputWrapper}>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor={colors.gray}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
                textAlign="center"
              />
              <Text style={styles.currencySymbol}>{currencySymbol}</Text>
            </View>
          </View>

          <Button
            title={t("save")}
            onPress={handleSubmit}
            loading={loading}
            style={styles.submitButton}
          />
        </View>
      </View>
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
  container: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: "90%",
    maxWidth: 400,
    ...shadows.large,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h3,
  },
  customerName: {
    ...typography.body,
    color: colors.primary,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  typeSelector: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  typeButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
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
    color: colors.gray,
    fontWeight: "600",
  },
  typeButtonTextActive: {
    color: colors.white,
  },
  amountContainer: {
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  amountLabel: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  amountInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },
  amountInput: {
    flex: 1,
    paddingVertical: spacing.lg,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  currencySymbol: {
    fontSize: 18,
    color: colors.gray,
    marginLeft: spacing.sm,
  },
  submitButton: {
    marginTop: spacing.md,
  },
});

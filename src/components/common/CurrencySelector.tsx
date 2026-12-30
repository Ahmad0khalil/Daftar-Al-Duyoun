import { Currency, currencies } from "@/config/i18n";
import { borderRadius, colors, spacing } from "@/constants/theme";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface CurrencySelectorProps {
  value: Currency;
  onChange: (currency: Currency) => void;
}

const CURRENCY_OPTIONS = Object.keys(currencies) as Currency[];

export function CurrencySelector({ value, onChange }: CurrencySelectorProps) {
  return (
    <View style={styles.container}>
      {CURRENCY_OPTIONS.map((code) => {
        const isActive = value === code;
        return (
          <TouchableOpacity
            key={code}
            style={[styles.button, isActive && styles.buttonActive]}
            onPress={() => onChange(code)}
          >
            <Text style={[styles.code, isActive && styles.textActive]}>
              {code}
            </Text>
            <Text style={[styles.symbol, isActive && styles.textActive]}>
              {currencies[code].symbol}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing.md,
  },
  button: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    backgroundColor: colors.white,
    gap: 2,
  },
  buttonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  code: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.gray,
  },
  symbol: {
    fontSize: 12,
    color: colors.gray,
  },
  textActive: {
    color: colors.white,
  },
});

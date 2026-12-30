import { currencies, Language, translations } from "@/config/i18n";
import { CurrencyTotals } from "@/services/dashboardService";
import * as Clipboard from "expo-clipboard";
import { Alert, Linking, Platform } from "react-native";
import { formatLevantDate } from "./date";

interface LedgerTransaction {
  id: number;
  created_at: number;
  description?: string;
  amount: number;
  currency: string;
  type: "debt" | "payment";
}

interface LedgerShareData {
  customerName: string;
  transactions: LedgerTransaction[];
  totalsByCurrency: Record<string, CurrencyTotals>;
}

const t = (language: Language, key: keyof typeof translations.en): string => {
  return translations[language][key] || translations.en[key] || key;
};

// Looks up a currency's display symbol, falling back to the raw code for
// any currency that isn't in the config (defensive, since this value
// ultimately comes from a database column rather than a fixed enum).
const symbolFor = (code: string): string =>
  (currencies as Record<string, { symbol: string }>)[code]?.symbol ?? code;

export const formatLedgerForWhatsApp = (
  data: LedgerShareData,
  language: Language = "ar",
): string => {
  const { customerName, transactions, totalsByCurrency } = data;

  const formatNumber = (n: number) => Math.abs(n).toLocaleString("en-US");

  const lines: string[] = [];

  // Header
  lines.push(
    `📋 ${t(language, "statement_title")}`,
    "",
    `${t(language, "customer")}: ${customerName}`,
    `${t(language, "date")}: ${formatLevantDate(
      Math.floor(Date.now() / 1000),
      language,
    )}`,
    "",
    "━━━━━━━━━━━━━━━━━━",
    "",
  );

  // Transactions
  if (transactions.length === 0) {
    lines.push(`📭 ${t(language, "no_transactions")}`);
  } else {
    transactions.forEach((tx) => {
      const sign = tx.type === "debt" ? "+" : "-";

      lines.push(
        formatLevantDate(tx.created_at, language),
        `${sign} ${formatNumber(tx.amount)} ${symbolFor(tx.currency)}`,
      );

      if (tx.description?.trim()) {
        lines.push(tx.description.trim());
      }

      lines.push("");
    });
  }

  // Balance
  lines.push(
    "━━━━━━━━━━━━━━━━━━",
    "",
    `💰 ${t(language, "statement_balance")}`,
    "",
  );

  const activeCurrencies = Object.keys(totalsByCurrency);

  if (activeCurrencies.length === 0) {
    lines.push(t(language, "balanced"));
  } else {
    activeCurrencies.forEach((currency) => {
      const { net } = totalsByCurrency[currency];

      const status =
        net > 0
          ? t(language, "pending")
          : net < 0
            ? t(language, "credit_balance")
            : t(language, "balanced");

      lines.push(
        `${currency.toUpperCase()}: ${formatNumber(net)} ${symbolFor(
          currency,
        )} ${status}`,
      );
    });
  }

  // Footer
  lines.push("", "━━━━━━━━━━━━━━━━━━", "", t(language, "statement_footer"));

  return lines.join("\n");
};

export const shareViaWhatsApp = async (
  message: string,
  language: Language = "ar",
): Promise<void> => {
  try {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `whatsapp://send?text=${encodedMessage}`;
    const canOpen = await Linking.canOpenURL(whatsappUrl);

    if (canOpen) {
      await Linking.openURL(whatsappUrl);
    } else {
      Alert.alert(
        t(language, "whatsapp_not_installed"),
        t(language, "whatsapp_open_web"),
        [
          { text: t(language, "cancel"), style: "cancel" },
          {
            text: t(language, "open_in_browser"),
            onPress: async () => {
              const webUrl = `https://wa.me/?text=${encodedMessage}`;
              await Linking.openURL(webUrl);
            },
          },
          {
            text: t(language, "install_whatsapp"),
            onPress: () => {
              const storeUrl = Platform.select({
                ios: "https://apps.apple.com/app/whatsapp-messenger/id310633997",
                android:
                  "https://play.google.com/store/apps/details?id=com.whatsapp",
              });
              if (storeUrl) {
                Linking.openURL(storeUrl);
              }
            },
          },
        ],
      );
    }
  } catch (error) {
    console.error("Error sharing via WhatsApp:", error);
    Alert.alert(t(language, "error"), t(language, "share_error"));
  }
};

export const copyToClipboard = async (
  message: string,
  language: Language = "ar",
): Promise<boolean> => {
  try {
    await Clipboard.setStringAsync(message);
    return true;
  } catch (error) {
    console.error("Error copying to clipboard:", error);
    Alert.alert(t(language, "error"), t(language, "copy_error"));
    return false;
  }
};

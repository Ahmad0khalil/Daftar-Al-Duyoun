import { Language, translations } from "@/config/i18n";
import * as Clipboard from "expo-clipboard";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Alert, Linking, Platform } from "react-native";
import { formatLevantDate } from "./date";

interface LedgerShareData {
  customerName: string;
  transactions: {
    id: number;
    date: string;
    created_at: number;
    description: string;
    amount: number;
    type: "debt" | "payment";
  }[];
  totalBalance: number;
  currency: string;
}

const t = (language: Language, key: keyof typeof translations.en): string => {
  return translations[language][key] || translations.en[key] || key;
};

export const formatLedgerForWhatsApp = (
  data: LedgerShareData,
  language: Language = "ar",
): string => {
  const { customerName, transactions, totalBalance, currency } = data;

  const nowTimestamp = Math.floor(Date.now() / 1000);
  const headerDate = formatLevantDate(nowTimestamp, language);

  const formatNumber = (n: number) => Math.abs(n).toLocaleString("en-US");

  let message = `🧾 *${customerName}* - ${t(language, "statement_title")}\n`;
  message += `━━━━━━━━━━━━━━━━━━━━\n`;

  if (transactions.length === 0) {
    message += `📭 ${t(language, "no_transactions")}\n`;
  } else {
    transactions.forEach((transaction) => {
      const shortDate = formatLevantDate(transaction.created_at, language);
      const sign = transaction.type === "debt" ? "+" : "-";
      const amount = formatNumber(transaction.amount);
      const emoji = transaction.type === "debt" ? "📝" : "💵";

      // All on one line for compact view
      message += `${shortDate} ${emoji} ${sign}${amount} ${currency}`;

      // Add description if exists
      const hasCustomDescription =
        transaction.description &&
        transaction.description !== t(language, "debt") &&
        transaction.description !== t(language, "payment");

      if (hasCustomDescription) {
        message += ` • ${transaction.description}`;
      }
      message += `\n`;
    });
  }

  message += `━━━━━━━━━━━━━━━━━━━━\n`;
  message += `💰 *${t(language, "statement_balance")}:* `;
  const balanceSign = totalBalance > 0 ? "+" : "";
  message += `${balanceSign}${formatNumber(totalBalance)} ${currency}\n`;

  if (totalBalance > 0) {
    message += `⚠️ ${t(language, "please_pay")}\n`;
  } else if (totalBalance < 0) {
    message += `✅ ${t(language, "credit_balance")}\n`;
  }

  message += `📱 _${t(language, "statement_footer")}_`;

  return message;
};

export const shareViaWhatsApp = async (
  message: string,
  language: Language = "ar",
): Promise<void> => {
  try {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `whatsapp://send?text=${encodedMessage}`;

    try {
      await Linking.openURL(whatsappUrl);
      return;
    } catch {
      const isExpoGoOnIOS =
        Platform.OS === "ios" &&
        Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
      let useNeutralFallback = isExpoGoOnIOS;

      if (Platform.OS === "ios" && !isExpoGoOnIOS) {
        try {
          if (await Linking.canOpenURL("whatsapp://")) {
            return;
          }
        } catch {
          useNeutralFallback = true;
        }
      }

      Alert.alert(
        t(
          language,
          useNeutralFallback ? "whatsapp_not_opened" : "whatsapp_not_installed",
        ),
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

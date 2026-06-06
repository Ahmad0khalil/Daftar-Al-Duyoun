import * as Clipboard from "expo-clipboard";
import { Alert, Linking, Platform } from "react-native";
import { Language, translations } from "../config/i18n";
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
  console.log("------ data for sharing ------:", data); // Debug log
  // Use your formatLevantDate utility for the header date as well
  const nowTimestamp = Math.floor(Date.now() / 1000);
  const headerDate = formatLevantDate(nowTimestamp, language);

  const formatNumber = (n: number) =>
    // Math.abs(n).toLocaleString(language === "ar" ? "ar-AE" : "en-US");
    Math.abs(n).toLocaleString("en-US");

  let message = `🧾 *${t(language, "statement_title")}*\n`;
  message += `━━━━━━━━━━━━━━━━━━━━\n\n`;

  message += `👤 *${t(language, "statement_customer")}:* ${customerName}\n`;
  message += `📅 *${t(language, "statement_date")}:* ${headerDate}\n\n`;

  message += `📋 *${t(language, "statement_transactions")}*\n`;
  message += `────────────────────\n`;

  if (transactions.length === 0) {
    message += `${t(language, "no_transactions")}\n\n`;
  } else {
    transactions.forEach((t) => {
      // Use your utility for the transaction date
      const shortDate = formatLevantDate(t.created_at, language);
      const sign = t.type === "debt" ? "+" : "-";
      const amount = formatNumber(t.amount);
      const description = t.description || ""; // Handle optional description

      message += `${shortDate}  |  ${description}\n`;
      message += `${sign}${amount} ${currency}\n`;
      message += `────────────────────\n`;
    });
  }

  message += `\n💰 *${t(language, "statement_balance")}:* `;

  const balanceSign = totalBalance > 0 ? "+" : totalBalance < 0 ? "-" : "";
  message += `${balanceSign}${formatNumber(totalBalance)} ${currency}\n\n`;

  if (totalBalance > 0) {
    message += `⚠️ ${t(language, "please_pay")}\n`;
  } else if (totalBalance < 0) {
    message += `✅ ${t(language, "credit_balance")}\n`;
  } else {
    message += `✅ ${t(language, "account_balanced")}\n`;
  }

  message += `\n━━━━━━━━━━━━━━━━━━━━\n`;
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

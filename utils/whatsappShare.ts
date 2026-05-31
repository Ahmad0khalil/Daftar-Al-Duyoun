import * as Clipboard from "expo-clipboard";
import { Alert, Linking, Platform } from "react-native";
import { Language, translations } from "../config/i18n";

interface LedgerShareData {
  customerName: string;
  transactions: {
    id: number;
    date: string;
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
  const locale = language === "ar" ? "ar-EG" : "en-US";

  const today = new Date();
  const formattedDate = today.toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  let message = `*${t(language, "statement_title")}*\n`;
  message += `━━━━━━━━━━━━━━━━\n\n`;
  message += `👤 *${t(language, "statement_customer")}:* ${customerName}\n`;
  message += `📅 *${t(language, "statement_date")}:* ${formattedDate}\n\n`;

  if (transactions.length > 0) {
    message += `📋 *${t(language, "statement_transactions")}:*\n\n`;

    transactions.forEach((trans) => {
      const transDate = trans.date ? new Date(trans.date) : new Date();
      const shortDate = transDate.toLocaleDateString(locale, {
        month: "numeric",
        day: "numeric",
      });

      const sign = trans.type === "debt" ? "+" : "-";
      const formattedAmount = Math.abs(trans.amount).toLocaleString();

      message += `• ${shortDate} - ${trans.description}\n`;
      message += `  ${sign}${formattedAmount} ${currency}\n\n`;
    });
  }

  message += `━━━━━━━━━━━━━━━━\n`;
  const totalSign = totalBalance >= 0 ? "+" : "";
  const formattedTotal = Math.abs(totalBalance).toLocaleString();
  message += `💰 *${t(language, "statement_balance")}:* ${totalSign}${formattedTotal} ${currency}\n`;

  if (totalBalance > 0) {
    message += `\n⚠️ ${t(language, "please_pay")}\n`;
  } else if (totalBalance < 0) {
    message += `\n✅ ${t(language, "credit_balance")}\n`;
  } else {
    message += `\n✅ ${t(language, "account_balanced")}\n`;
  }

  message += `\n📱 _${t(language, "statement_footer")}_`;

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

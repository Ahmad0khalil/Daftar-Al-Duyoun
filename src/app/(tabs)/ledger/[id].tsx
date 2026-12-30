import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SafeScreen } from "@/components/common/SafeScreen";
import { CustomerHeader } from "@/components/customers/CustomerHeader";
import { CurrencyBalancesSection } from "@/components/dashboard/CurrencyBalancesSection";
import { FloatingButton } from "@/components/FloatingButton";
import { TransactionCard } from "@/components/transactions/TransactionCard";
import { TransactionModal } from "@/components/transactions/TransactionModal";
import { Currency } from "@/config/i18n";
import { borderRadius, colors, shadows, spacing } from "@/constants/theme";
import { useCurrency } from "@/context/CurrencyContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import {
  addCustomerTransaction,
  CustomerDetails,
  deleteCustomer,
  deleteTransaction,
  getCustomerDetails,
} from "@/services/ledgerService";
import {
  formatLedgerForWhatsApp,
  shareViaWhatsApp,
} from "@/utils/whatsappShare";
import { Ionicons } from "@expo/vector-icons";
import {
  router,
  useFocusEffect,
  useLocalSearchParams,
  useNavigation,
} from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function CustomerDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const { t, isRTL, language } = useLanguage();
  const { format: formatCurrency } = useCurrency();
  const { showToast } = useToast();
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      const tabNav = navigation.getParent();
      tabNav?.setOptions({ headerShown: false });
      return () => tabNav?.setOptions({ headerShown: true });
    }, [navigation]),
  );

  const [customer, setCustomer] = useState<CustomerDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const loadCustomerData = async () => {
    try {
      if (!db) return;
      const data = await getCustomerDetails(db, parseInt(id));
      setCustomer(data);
    } catch (error) {
      console.error("Error loading customer:", error);
      Alert.alert(t("error"), t("load_customer_error"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomerData();
  }, [id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCustomerData();
    setRefreshing(false);
  };

  const handleAddTransaction = async (
    amount: number,
    type: "debt" | "payment",
    currency: Currency,
    description?: string,
  ) => {
    try {
      await addCustomerTransaction(
        db,
        parseInt(id),
        amount,
        type,
        currency,
        description,
      );
      await loadCustomerData();
      showToast(
        type === "debt" ? t("debt_added") : t("payment_added"),
        "success",
      );
    } catch (error) {
      console.error("Error adding transaction:", error);
      throw error;
    }
  };

  const handleDeleteTransaction = (
    transactionId: number,
    amount: number,
    type: string,
    currency: string,
  ) => {
    Alert.alert(
      t("delete_transaction"),
      t("delete_transaction_confirm")
        .replace("{type}", type === "debt" ? t("debt") : t("payment"))
        .replace(
          "{amount}",
          formatCurrency(Math.abs(amount), currency as Currency),
        ),
      [
        { text: t("cancel"), style: "cancel" },
        {
          text: t("delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTransaction(db, transactionId);
              showToast(t("delete_transaction_success"), "success");
              loadCustomerData();
            } catch (error) {
              console.error("Error deleting transaction:", error);
              Alert.alert(t("error"), t("delete_transaction_error"));
            }
          },
        },
      ],
    );
  };

  const handleDeleteCustomer = () => {
    Alert.alert(
      t("delete_customer"),
      t("delete_customer_confirm").replace("{name}", customer?.name ?? ""),
      [
        { text: t("cancel"), style: "cancel" },
        {
          text: t("delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCustomer(db, parseInt(id));
              showToast(t("delete_customer_success"), "success");
              router.back();
            } catch (error) {
              console.error("Error deleting customer:", error);
              Alert.alert(t("error"), t("delete_customer_error"));
            }
          },
        },
      ],
    );
  };

  const buildShareData = () => {
    if (!customer) return null;

    return {
      customerName: customer.name,
      transactions: customer.transactions.map((tx) => ({
        id: tx.id,
        created_at: tx.created_at,
        description:
          tx.description || (tx.type === "debt" ? t("debt") : t("payment")),
        amount: tx.amount,
        currency: tx.currency,
        type: tx.type,
      })),
      totalsByCurrency: customer.totals_by_currency,
    };
  };

  const handleShareViaWhatsApp = () => {
    const shareData = buildShareData();
    if (!shareData) return;

    const message = formatLedgerForWhatsApp(shareData, language);
    shareViaWhatsApp(message, language);
  };

  const handleGeneralShare = async () => {
    const shareData = buildShareData();
    if (!shareData) return;

    const message = formatLedgerForWhatsApp(shareData, language);

    try {
      await Share.share({
        message,
        title: `${t("statement_for")} ${customer?.name}`,
      });
      showToast(t("share_success"), "success");
    } catch (error) {
      console.error("Error sharing:", error);
      showToast(t("share_error"), "error");
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!customer) {
    return (
      <EmptyState
        title={t("customer_not_found")}
        message={t("customer_not_found_message")}
        icon="sad-outline"
        buttonText={t("back")}
        onButtonPress={() => router.back()}
      />
    );
  }

  return (
    <SafeScreen style={styles.wrapper}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <CustomerHeader
          customerName={customer.name}
          onDelete={handleDeleteCustomer}
        />

        <Card variant="elevated" style={styles.infoCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {customer.name.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={styles.customerName}>{customer.name}</Text>
        </Card>

        <CurrencyBalancesSection
          activeCurrencies={customer.active_currencies}
          totalsByCurrency={customer.totals_by_currency}
          style={styles.balancesSection}
        />

        <View style={styles.shareSection}>
          <View style={styles.shareHeader}>
            <Ionicons
              name="share-social-outline"
              size={22}
              color={colors.primary}
            />
            <Text style={styles.shareTitle}>{t("share_statement")}</Text>
          </View>

          <View style={styles.shareOptions}>
            <TouchableOpacity
              style={[styles.shareOption, styles.whatsappOption]}
              onPress={handleShareViaWhatsApp}
              activeOpacity={0.8}
            >
              <View style={styles.shareOptionIcon}>
                <Ionicons name="logo-whatsapp" size={28} color="#25D366" />
              </View>
              <Text style={styles.shareOptionText}>WhatsApp</Text>
              <Text style={styles.shareOptionDescription}>
                {t("share_via_whatsapp")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.shareOption, styles.generalShareOption]}
              onPress={handleGeneralShare}
              activeOpacity={0.8}
            >
              <View style={styles.shareOptionIcon}>
                <Ionicons
                  name="share-outline"
                  size={28}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.shareOptionText}>{t("other_apps")}</Text>
              <Text style={styles.shareOptionDescription}>
                {t("share_via_other_apps")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>{t("transaction_history")}</Text>

          {customer.transactions.length === 0 ? (
            <EmptyState
              title={t("no_transactions")}
              message={t("no_transactions")}
              icon="document-text-outline"
              buttonText={t("add_transaction")}
              onButtonPress={() => setModalVisible(true)}
            />
          ) : (
            customer.transactions.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                transaction={transaction}
                showCustomerName={false}
                onLongPress={() =>
                  handleDeleteTransaction(
                    transaction.id,
                    transaction.amount,
                    transaction.type,
                    transaction.currency,
                  )
                }
                onDelete={() =>
                  handleDeleteTransaction(
                    transaction.id,
                    transaction.amount,
                    transaction.type,
                    transaction.currency,
                  )
                }
              />
            ))
          )}
        </View>

        <View style={styles.footerStats}>
          <View style={styles.footerStatItem}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colors.muted[600]}
            />
            <Text style={styles.footerStatText} numberOfLines={1}>
              {customer.transactions.length} {t("total_transactions")}
            </Text>
          </View>
          <View style={styles.footerStatItem}>
            <Ionicons
              name="refresh-outline"
              size={16}
              color={colors.muted[600]}
            />
            <Text style={styles.footerStatText} numberOfLines={1}>
              {t("last_update")}:{" "}
              {new Date().toLocaleDateString(isRTL ? "ar-EG" : "en-US")}
            </Text>
          </View>
        </View>
      </ScrollView>

      <FloatingButton onPress={() => setModalVisible(true)} />

      <TransactionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleAddTransaction}
        customerName={customer.name}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: spacing.xxxl + 72,
  },
  infoCard: {
    margin: spacing.md,
    marginBottom: 0,
    alignItems: "center",
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
    ...shadows.medium,
  },
  avatarText: {
    color: colors.white,
    fontSize: 32,
    fontWeight: "700",
  },
  customerName: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  balancesSection: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  shareSection: {
    margin: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    ...shadows.medium,
  },
  shareHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  shareTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.dark,
  },
  shareOptions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  shareOption: {
    flex: 1,
    alignItems: "center",
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  whatsappOption: {
    borderColor: "#25D366",
    backgroundColor: "#25D36608",
  },
  generalShareOption: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}08`,
  },
  shareOptionIcon: {
    marginBottom: spacing.sm,
  },
  shareOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.dark,
    marginBottom: spacing.xs,
  },
  shareOptionDescription: {
    fontSize: 11,
    textAlign: "center",
    color: colors.muted[600],
  },
  transactionsSection: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: spacing.md,
  },
  footerStats: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  footerStatItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.round,
    ...shadows.small,
  },
  footerStatText: {
    fontSize: 12,
    color: colors.muted[600],
  },
});

import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SafeScreen } from "@/components/common/SafeScreen";
import { CustomerHeader } from "@/components/customers/CustomerHeader";
import { FloatingButton } from "@/components/FloatingButton";
import { StatCard } from "@/components/stats/StatCard";
import { TransactionCard } from "@/components/transactions/TransactionCard";
import { TransactionModal } from "@/components/transactions/TransactionModal";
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
    Platform,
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
  const { format: formatCurrency, getCurrencyConfig } = useCurrency();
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
  const [submitting, setSubmitting] = useState(false);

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
    description?: string,
  ) => {
    setSubmitting(true);
    try {
      await addCustomerTransaction(db, parseInt(id), amount, type, description);
      await loadCustomerData();
      showToast(
        type === "debt" ? t("debt_added") : t("payment_added"),
        "success",
      );
      return Promise.resolve();
    } catch (error) {
      console.error("Error adding transaction:", error);
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = (
    transactionId: number,
    amount: number,
    type: string,
  ) => {
    Alert.alert(
      t("delete_transaction"),
      t("delete_transaction_confirm")
        .replace("{type}", type === "debt" ? t("debt") : t("payment"))
        .replace("{amount}", formatCurrency(Math.abs(amount))),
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

    const currencySymbol = getCurrencyConfig().symbol;

    return {
      customerName: customer.name,
      transactions: customer.transactions.map((tx) => ({
        id: tx.id,
        date: tx.formatted_date ?? new Date(tx.created_at * 1000).toISOString(),
        created_at: tx.created_at,
        description:
          tx.description || (tx.type === "debt" ? t("debt") : t("payment")),
        amount: tx.amount,
        type: tx.type as "debt" | "payment",
      })),
      totalBalance: customer.balance,
      currency: currencySymbol,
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
        message: message,
        title: `${t("statement_for")} ${customer?.name}`,
      });
      showToast(t("share_success"), "success");
    } catch (error) {
      console.error("Error sharing:", error);
      showToast(t("share_error"), "error");
    }
  };

  const getBalanceColor = () => {
    if (!customer) return colors.muted[600];
    if (customer.balance > 0) return colors.danger;
    if (customer.balance < 0) return colors.success;
    return colors.muted[600];
  };

  const getBalanceIcon = () => {
    if (!customer) return "remove-circle-outline";
    if (customer.balance > 0) return "trending-up";
    if (customer.balance < 0) return "trending-down";
    return "remove-circle-outline";
  };

  const getBalanceText = () => {
    if (!customer) return t("balanced");
    if (customer.balance > 0) return t("debtor");
    if (customer.balance < 0) return t("creditor");
    return t("balanced");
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
        {/* Header */}
        <CustomerHeader
          customerName={customer.name}
          onDelete={handleDeleteCustomer}
        />

        {/* Customer Info Card */}
        <Card variant="elevated" style={styles.infoCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {customer.name.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text
            style={[
              styles.customerName,
              { writingDirection: isRTL ? "rtl" : "ltr" },
            ]}
          >
            {customer.name}
          </Text>

          {/* Balance Section */}
          <View style={styles.balanceSection}>
            <Text style={styles.balanceLabel}>{t("current_balance")}</Text>
            <Text
              style={[styles.balanceAmount, { color: getBalanceColor() }]}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {formatCurrency(Math.abs(customer.balance))}
            </Text>
            <View
              style={[
                styles.balanceBadge,
                { backgroundColor: `${getBalanceColor()}15` },
              ]}
            >
              <Ionicons
                name={getBalanceIcon()}
                size={16}
                color={getBalanceColor()}
              />
              <Text style={[styles.badgeText, { color: getBalanceColor() }]}>
                {getBalanceText()}
              </Text>
            </View>
          </View>

          {/* Summary Stats */}
          <View style={styles.summaryStats}>
            <StatCard
              title={t("total_debt")}
              value={formatCurrency(customer.total_debts)}
              icon="trending-up"
              color={colors.danger}
            />
            <StatCard
              title={t("total_paid")}
              value={formatCurrency(customer.total_payments)}
              icon="trending-down"
              color={colors.success}
            />
          </View>
        </Card>

        {/* Share Statement Section - New UI */}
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
            {/* WhatsApp Button */}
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

            {/* General Share Button */}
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

        {/* Transactions History */}
        <View style={styles.transactionsSection}>
          <Text
            style={[
              styles.sectionTitle,
              {
                direction: isRTL ? "rtl" : "ltr",
                writingDirection: isRTL ? "rtl" : "ltr",
                textAlign: Platform.OS === "web" && isRTL ? "right" : "left",
              },
            ]}
          >
            {t("transaction_history")}
          </Text>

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
                transaction={transaction as any}
                showCustomerName={false}
                onLongPress={() =>
                  handleDeleteTransaction(
                    transaction.id,
                    transaction.amount,
                    transaction.type,
                  )
                }
                onDelete={() =>
                  handleDeleteTransaction(
                    transaction.id,
                    transaction.amount,
                    transaction.type,
                  )
                }
              />
            ))
          )}
        </View>

        {/* Quick Stats Footer */}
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
    marginBottom: spacing.lg,
    textAlign: "center",
  },
  balanceSection: {
    alignItems: "center",
    width: "100%",
    marginBottom: spacing.lg,
  },
  balanceLabel: {
    fontSize: 13,
    color: colors.muted[600],
    marginBottom: spacing.xs,
    fontWeight: "500",
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: "700",
    marginBottom: spacing.sm,
  },
  balanceBadge: {
    flexDirection: "row",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.round,
    alignItems: "center",
    gap: spacing.xs,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
  },
  summaryStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: spacing.sm,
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
    paddingStart: spacing.lg,
    paddingEnd: spacing.lg,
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

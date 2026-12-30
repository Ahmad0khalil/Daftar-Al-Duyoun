import { Card } from "@/components/common/Card";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { SwipeableCustomerCard } from "@/components/customers/SwipeableCustomerCard";
import { FloatingButton } from "@/components/FloatingButton";
import { SearchBar } from "@/components/SearchBar";
import { borderRadius, colors, spacing } from "@/constants/theme";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import {
  CustomerSummary,
  deleteCustomer,
  getLedgerData,
} from "@/services/ledgerService";
import {
  isCustomerBalanced,
  isCustomerCreditor,
  isCustomerDebtor,
} from "@/utils/balanceStatus";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

export default function LedgerScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { t, isRTL } = useLanguage();
  const { showToast } = useToast();
  const { width: screenWidth } = useWindowDimensions();

  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<CustomerSummary[]>(
    [],
  );
  const [refreshing, setRefreshing] = useState(false);
  const [listKey, setListKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<
    "all" | "debtor" | "creditor" | "balanced"
  >("all");

  const loadLedgerData = async () => {
    try {
      const data = await getLedgerData(db);
      setCustomers(data);
      applyFilters(data, searchQuery, selectedFilter);

      // force remount of FlatList items
      setListKey((prev) => prev + 1);
    } catch (error) {
      console.error("Error loading ledger data:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (
    data: CustomerSummary[],
    query: string,
    filter: string,
  ) => {
    let filtered = [...data];

    // Apply search filter
    if (query.trim()) {
      filtered = filtered.filter((customer) =>
        customer.name.toLowerCase().includes(query.toLowerCase()),
      );
    }

    // Apply balance filter
    switch (filter) {
      case "debtor":
        filtered = filtered.filter((c) =>
          isCustomerDebtor(c.totals_by_currency, c.active_currencies),
        );
        break;
      case "creditor":
        filtered = filtered.filter((c) =>
          isCustomerCreditor(c.totals_by_currency, c.active_currencies),
        );
        break;
      case "balanced":
        filtered = filtered.filter((c) =>
          isCustomerBalanced(c.totals_by_currency, c.active_currencies),
        );
        break;
      default:
        break;
    }

    setFilteredCustomers(filtered);
  };

  useFocusEffect(
    useCallback(() => {
      loadLedgerData();
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLedgerData();
    setRefreshing(false);
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    applyFilters(customers, text, selectedFilter);
  };

  const handleFilter = (filter: "all" | "debtor" | "creditor" | "balanced") => {
    setSelectedFilter(filter);
    applyFilters(customers, searchQuery, filter);
  };

  const handleDeleteCustomer = (customerId: number, customerName: string) => {
    Alert.alert(
      t("delete_customer"),
      t("delete_customer_confirm").replace("{name}", customerName),
      [
        { text: t("cancel"), style: "cancel" },
        {
          text: t("delete"),
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCustomer(db, customerId);
              await loadLedgerData();
              showToast(t("delete_customer_success"), "success");
            } catch (error) {
              console.error("Error deleting customer:", error);
              Alert.alert(t("error"), t("delete_customer_error"));
            }
          },
        },
      ],
    );
  };

  const getFilterCounts = () => {
    return {
      all: customers.length,
      debtor: customers.filter((c) =>
        isCustomerDebtor(c.totals_by_currency, c.active_currencies),
      ).length,
      creditor: customers.filter((c) =>
        isCustomerCreditor(c.totals_by_currency, c.active_currencies),
      ).length,
      balanced: customers.filter((c) =>
        isCustomerBalanced(c.totals_by_currency, c.active_currencies),
      ).length,
    };
  };

  const filterCounts = getFilterCounts();

  // Filter button width calculation for 4 buttons
  const filterButtonWidth = (screenWidth - spacing.lg * 2 - spacing.sm * 3) / 4;

  const renderFilterButton = (
    filter: "all" | "debtor" | "creditor" | "balanced",
    label: string,
    icon: string,
  ) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        { width: filterButtonWidth },
        selectedFilter === filter && styles.filterButtonActive,
      ]}
      onPress={() => handleFilter(filter)}
      activeOpacity={0.7}
    >
      <Ionicons
        name={icon as any}
        size={18}
        color={selectedFilter === filter ? colors.white : colors.muted[600]}
      />
      <Text
        style={[
          styles.filterButtonText,
          selectedFilter === filter && styles.filterButtonTextActive,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      <View
        style={[
          styles.filterBadge,
          selectedFilter === filter && styles.filterBadgeActive,
        ]}
      >
        <Text
          style={[
            styles.filterBadgeText,
            selectedFilter === filter && styles.filterBadgeTextActive,
          ]}
        >
          {filterCounts[filter]}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Stats Summary Card */}
      <Card variant="elevated" style={styles.statsCard}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{filterCounts.all}</Text>
            <Text style={styles.statLabel} numberOfLines={1}>
              {t("total_customers")}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              {filterCounts.debtor}
            </Text>
            <Text style={styles.statLabel} numberOfLines={1}>
              {t("debtors")}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.success }]}>
              {filterCounts.creditor}
            </Text>
            <Text style={styles.statLabel} numberOfLines={1}>
              {t("creditors")}
            </Text>
          </View>
        </View>
      </Card>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder={t("search_customers")}
          onClear={() => handleSearch("")}
        />
      </View>

      {/* Filter Buttons */}
      <View style={styles.filtersContainer}>
        <View style={styles.filtersRow}>
          {renderFilterButton("all", t("all"), "people-outline")}
          {renderFilterButton("debtor", t("debtors"), "trending-up")}
          {renderFilterButton("creditor", t("creditors"), "trending-down")}
          {renderFilterButton(
            "balanced",
            t("balanced"),
            "checkmark-circle-outline",
          )}
        </View>
      </View>

      {/* Swipe hint */}
      {filteredCustomers.length > 0 && (
        <Text style={styles.swipeHint}>{t("swipe_to_delete_hint")}</Text>
      )}

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {filteredCustomers.length}{" "}
          {filteredCustomers.length === 1 ? t("customer") : t("customers")}
        </Text>
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => handleSearch("")}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.clearText}>{t("clear")}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderItem = ({
    item,
    index,
  }: {
    item: CustomerSummary;
    index: number;
  }) => (
    <SwipeableCustomerCard
      name={item.name}
      activeCurrencies={item.active_currencies}
      totalsByCurrency={item.totals_by_currency}
      onPress={() =>
        router.push({
          pathname: "/(tabs)/ledger/[id]",
          params: { id: String(item.id) },
        })
      }
      onDelete={() => handleDeleteCustomer(item.id, item.name)}
      showBalance={true}
    />
  );

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        key={listKey}
        data={filteredCustomers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <EmptyState
            title={searchQuery ? t("no_results") : t("no_customers")}
            message={
              searchQuery ? t("try_different_search") : t("add_first_customer")
            }
            icon={searchQuery ? "search-outline" : "people-outline"}
            buttonText={!searchQuery ? t("add_customer") : undefined}
            onButtonPress={
              !searchQuery ? () => router.push("/add-transaction") : undefined
            }
          />
        }
        contentContainerStyle={
          filteredCustomers.length === 0
            ? styles.emptyList
            : styles.listContainer
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <FloatingButton onPress={() => router.push("/add-transaction")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxxl + 60, // Extra padding for FAB
  },
  emptyList: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  headerContainer: {
    marginBottom: spacing.md,
  },
  statsCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 11,
    color: colors.muted[600],
    textAlign: "center",
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
  },
  searchContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  filtersContainer: {
    marginBottom: spacing.sm,
  },
  filtersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  filterButton: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    minHeight: 80, // Ensure minimum touch target
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  filterButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.muted[600],
    textAlign: "center",
  },
  filterButtonTextActive: {
    color: colors.white,
    fontWeight: "700",
  },
  filterBadge: {
    backgroundColor: `${colors.muted[400]}20`,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.round,
    minWidth: 20,
    alignItems: "center",
    marginTop: 2,
  },
  filterBadgeActive: {
    backgroundColor: `${colors.white}30`,
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.muted[600],
  },
  filterBadgeTextActive: {
    color: colors.white,
  },
  swipeHint: {
    fontSize: 11,
    color: colors.muted[600],
    textAlign: "center",
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
    fontStyle: "italic",
  },
  resultsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  resultsText: {
    fontSize: 13,
    color: colors.muted[600],
    fontWeight: "500",
  },
  clearText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: "600",
  },
  separator: {
    height: spacing.sm,
  },
});

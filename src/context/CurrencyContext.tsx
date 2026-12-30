import {
  currencies,
  Currency,
  CurrencyConfig,
  CurrencyContextType,
} from "@/config/i18n";
import { storage, STORAGE_KEYS } from "@/config/storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";

const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined,
);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currency, setCurrencyState] = useState<Currency>("SYP");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    loadCurrency();
  }, []);

  const loadCurrency = async () => {
    try {
      const saved = await storage.getItem(STORAGE_KEYS.CURRENCY);
      if (saved && currencies[saved as Currency]) {
        setCurrencyState(saved as Currency);
      } else {
        // Default to SYP (Syrian Lira)
        await storage.setItem(STORAGE_KEYS.CURRENCY, "SYP");
      }
    } catch (error) {
      console.error("Error loading currency:", error);
      // Fallback to default without crashing
      setCurrencyState("SYP");
    } finally {
      setIsReady(true);
    }
  };

  const setCurrency = async (curr: Currency) => {
    try {
      await storage.setItem(STORAGE_KEYS.CURRENCY, curr);
      setCurrencyState(curr);
    } catch (error) {
      console.error("Error saving currency:", error);
      Alert.alert("Error", "Failed to save currency preference");
    }
  };

  // `currencyCode` lets callers format an amount in a specific currency
  // (e.g. a per-currency dashboard card) instead of the globally selected
  // one. When omitted, it falls back to the user's selected currency.
  const format = (amount: number, currencyCode?: Currency | string): string => {
    const resolvedCurrency = currencyCode ?? currency;
    const config = (currencies as Record<string, CurrencyConfig>)[
      resolvedCurrency
    ];
    const symbol = config?.symbol ?? resolvedCurrency;

    // Always render digits as plain English/Latin numerals (0-9), no
    // matter the currency or device locale — "ar-EG" would otherwise
    // render Arabic-Indic digits (٠١٢٣...) here.
    const formatted = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: resolvedCurrency === "SYP" ? 0 : 2,
    }).format(Math.abs(amount));

    return `${formatted} ${symbol}`;
  };

  const getCurrencyConfig = (): CurrencyConfig => {
    return currencies[currency];
  };

  if (!isReady) {
    return null;
  }

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrency, format, getCurrencyConfig }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within CurrencyProvider");
  }
  return context;
};

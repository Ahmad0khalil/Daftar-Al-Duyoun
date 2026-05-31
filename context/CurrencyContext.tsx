import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import {
    currencies,
    Currency,
    CurrencyConfig,
    CurrencyContextType,
} from "../config/i18n";
import { storage, STORAGE_KEYS } from "../config/storage";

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

  const format = (amount: number): string => {
    const config = currencies[currency];
    const formatted = new Intl.NumberFormat(
      currency === "SYP" ? "ar-EG" : "en-US",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: currency === "SYP" ? 0 : 2,
      },
    ).format(Math.abs(amount));

    return `${formatted} ${config.symbol}`;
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

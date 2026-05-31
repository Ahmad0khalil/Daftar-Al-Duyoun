import React, { createContext, useContext, useEffect, useState } from "react";
import { Alert, I18nManager } from "react-native";
import { Language, LanguageContextType, translations } from "../config/i18n";
import { storage, STORAGE_KEYS } from "../config/storage";

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<Language>("ar");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const saved = await storage.getItem(STORAGE_KEYS.LANGUAGE);
      if (saved === "en" || saved === "ar") {
        setLanguageState(saved);
        updateRTL(saved === "ar");
      } else {
        // Default to Arabic
        await storage.setItem(STORAGE_KEYS.LANGUAGE, "ar");
        updateRTL(true);
      }
    } catch (error) {
      console.error("Error loading language:", error);
      // Fallback to default without crashing
      setLanguageState("ar");
      updateRTL(true);
    } finally {
      setIsReady(true);
    }
  };

  const updateRTL = (isRTL: boolean) => {
    try {
      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);
    } catch (error) {
      console.error("Error setting RTL:", error);
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      await storage.setItem(STORAGE_KEYS.LANGUAGE, lang);
      setLanguageState(lang);
      updateRTL(lang === "ar");

      // Optional: Show success message
      // Alert.alert('Success', `Language changed to ${lang === 'ar' ? 'Arabic' : 'English'}`);
    } catch (error) {
      console.error("Error saving language:", error);
      Alert.alert("Error", "Failed to save language preference");
    }
  };

  const t = (key: keyof typeof translations.en): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  if (!isReady) {
    // Return null or a loading spinner while loading
    return null;
  }

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t, isRTL: language === "ar" }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};

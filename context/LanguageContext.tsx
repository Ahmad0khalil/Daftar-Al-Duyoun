import React, { createContext, useContext, useEffect, useState } from "react";
import { I18nManager } from "react-native";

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

      const lang = saved === "en" || saved === "ar" ? saved : "ar";

      setLanguageState(lang);

      // ❌ REMOVE THIS:
      // syncRTL(lang === "ar");
    } catch (error) {
      console.error("Error loading language:", error);
      setLanguageState("ar");
    } finally {
      setIsReady(true);
    }
  };

  const syncRTL = (shouldBeRTL: boolean) => {
    const current = I18nManager.isRTL;

    // 🚨 prevent infinite reload loop
    if (current === shouldBeRTL) return;

    I18nManager.allowRTL(shouldBeRTL);
    I18nManager.forceRTL(shouldBeRTL);

    // wait a bit before reload
    // setTimeout(() => {
    //   Updates.reloadAsync();
    // }, 300);
  };

  const setLanguage = async (lang: Language) => {
    try {
      await storage.setItem(STORAGE_KEYS.LANGUAGE, lang);

      setLanguageState(lang);

      const shouldBeRTL = lang === "ar";
      const current = I18nManager.isRTL;

      if (current !== shouldBeRTL) {
        I18nManager.allowRTL(shouldBeRTL);
        I18nManager.forceRTL(shouldBeRTL);

        //Updates.reloadAsync(); // only here
      }
    } catch (error) {
      console.error("Error saving language:", error);
    }
  };

  const t = (key: keyof typeof translations.en): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  if (!isReady) return null;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isRTL: I18nManager.isRTL,
      }}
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

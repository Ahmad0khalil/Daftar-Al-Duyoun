import { isRTL, Language, LanguageContextType, translations } from "@/config/i18n";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext<LanguageContextType | null>(null);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguageState] = useState<Language>("ar");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("app_language").then((saved) => {
      setLanguageState((saved as Language) ?? "ar");
      setIsReady(true);
    });
  }, []);

  const setLanguage = async (lang: Language) => {
    await AsyncStorage.setItem("app_language", lang);
    setLanguageState(lang);
  };

  const t = (key: keyof typeof translations.en): string => {
    return translations[language]?.[key] ?? translations.en[key] ?? key;
  };

  if (!isReady) return null;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL: isRTL(language) }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};
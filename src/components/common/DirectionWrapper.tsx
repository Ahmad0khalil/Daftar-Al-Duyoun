import { useLanguage } from "@/context/LanguageContext";
import { View } from "react-native";

export const DirectionWrapper = ({ children }: { children: React.ReactNode }) => {
  const { isRTL } = useLanguage();

  return (
    <View style={{ flex: 1, direction: isRTL ? "rtl" : "ltr" }}>
      {children}
    </View>
  );
};
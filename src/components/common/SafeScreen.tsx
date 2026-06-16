import { useLanguage } from "@/context/LanguageContext";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SafeScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  edges?: ("top" | "bottom")[];
}

export const SafeScreen: React.FC<SafeScreenProps> = ({
  children,
  style,
  edges = ["top"],
}) => {
  const insets = useSafeAreaInsets();
  const { isRTL } = useLanguage();

  return (
    <View
      style={[
        styles.container,
        { direction: isRTL ? "rtl" : "ltr" },
        edges.includes("top") && { paddingTop: insets.top },
        edges.includes("bottom") && { paddingBottom: insets.bottom },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
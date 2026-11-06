import { colors } from "@/constants/theme";
import { useLanguage } from "@/context/LanguageContext";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface SafeScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
  edges?: ("top" | "bottom")[];
  topBackgroundColor?: string;
}

export const SafeScreen: React.FC<SafeScreenProps> = ({
  children,
  style,
  edges = ["top"],
  topBackgroundColor = colors.white,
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
      {edges.includes("top") && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: insets.top,
            backgroundColor: topBackgroundColor,
          }}
        />
      )}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
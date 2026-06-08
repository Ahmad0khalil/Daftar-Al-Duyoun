import { DirectionWrapper } from "@/components/common/DirectionWrapper";
import { colors } from "@/constants/theme";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ToastProvider } from "@/context/ToastContext";
import { initDatabase } from "@/db/database";
import {
  Cairo_400Regular,
  Cairo_700Bold,
  useFonts,
} from "@expo-google-fonts/cairo";
import { Inter_400Regular, Inter_700Bold } from "@expo-google-fonts/inter";
import { Slot } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { ActivityIndicator, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Cairo_400Regular,
    Cairo_700Bold,
    Inter_400Regular,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SQLiteProvider databaseName="daftar.db" onInit={initDatabase}>
          <LanguageProvider>
            <CurrencyProvider>
              <ToastProvider>
                <DirectionWrapper>
                  <Slot />
                </DirectionWrapper>
              </ToastProvider>
            </CurrencyProvider>
          </LanguageProvider>
        </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

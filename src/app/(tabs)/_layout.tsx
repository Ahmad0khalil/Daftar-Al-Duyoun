import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "react-native";

import { useLanguage } from "@/context/LanguageContext";
import { Tabs } from "expo-router";
import { colors } from "../../constants/theme";

export default function TabLayout() {
  const { t, isRTL } = useLanguage();

  return (
    <>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />
      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.white,
          },
          headerTitleStyle: {
            fontFamily: isRTL ? "Cairo_700Bold" : "Inter_700Bold",
            color: colors.dark,
          },
          tabBarStyle: {
            backgroundColor: colors.white,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            height: 60,
          },
          tabBarLabelStyle: {
            fontFamily: isRTL ? "Cairo_700Bold" : "Inter_700Bold",
            fontSize: 12,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.gray,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t("app_name"),
            tabBarLabel: t("app_name"),
            headerShown: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="ledger"
          options={{
            title: t("customers"),
            tabBarLabel: t("customers"),
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="people-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: t("settings"),
            tabBarLabel: t("settings"),
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

import { Stack } from "expo-router";
import { useLanguage } from "../../../../context/LanguageContext";
import { colors } from "../../../constants/theme";

export default function LedgerLayout() {
  const { t } = useLanguage();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}

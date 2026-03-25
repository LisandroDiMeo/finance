import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SQLiteProvider } from "expo-sqlite";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import {
  MPLUS1_300Light,
  MPLUS1_400Regular,
  MPLUS1_500Medium,
  MPLUS1_600SemiBold,
  MPLUS1_700Bold,
} from "@expo-google-fonts/m-plus-1";
import { useEffect } from "react";
import "react-native-reanimated";
import "../global.css";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { migrateDb } from "@/src/db/migrations";

SplashScreen.preventAutoHideAsync();

const customLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: "#F97316",
    background: "#FFFBF5",
    card: "#FFFFFF",
    text: "#1C1917",
    border: "#E7E5E4",
  },
};

const customDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: "#F97316",
    background: "#1C1917",
    card: "#292524",
    text: "#FAFAF9",
    border: "#44403C",
  },
};

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const [fontsLoaded] = useFonts({
    MPLUS1_300Light,
    MPLUS1_400Regular,
    MPLUS1_500Medium,
    MPLUS1_600SemiBold,
    MPLUS1_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SQLiteProvider databaseName="finance.db" onInit={migrateDb}>
      <ThemeProvider
        value={colorScheme === "dark" ? customDarkTheme : customLightTheme}
      >
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="accounts"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="transactions"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="budgets"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="recurring"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="goals"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="settings"
            options={{ headerShown: false }}
          />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </SQLiteProvider>
  );
}

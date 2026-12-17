import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { LangProvider, t } from "@/i18n";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ThemeModeProvider, useTheme } from "@/lib/theme";

SplashScreen.preventAutoHideAsync();

function Navigator() {
  const { colors, dark } = useTheme();
  const { ready } = useAuth();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;
  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.brand, border: colors.border } }}>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShadowVisible: false, headerBackButtonDisplayMode: "minimal", headerTintColor: colors.text }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: "" }} />
        <Stack.Screen name="recipe/[slug]" options={{ title: "" }} />
        <Stack.Screen name="order/[id]" options={{ title: t("Order") }} />
        <Stack.Screen name="checkout" options={{ title: t("Checkout") }} />
        <Stack.Screen name="favourites" options={{ title: t("Favourites") }} />
        <Stack.Screen name="emails" options={{ title: t("Emails") }} />
        <Stack.Screen name="login" options={{ title: t("Log in"), presentation: "modal" }} />
        <Stack.Screen name="register" options={{ title: t("Create account"), presentation: "modal" }} />
        <Stack.Screen name="verify" options={{ title: t("Confirmation code"), presentation: "modal" }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } }));
  return (
    <QueryClientProvider client={client}>
      <ThemeModeProvider>
        <LangProvider>
          <AuthProvider>
            <Navigator />
          </AuthProvider>
        </LangProvider>
      </ThemeModeProvider>
    </QueryClientProvider>
  );
}

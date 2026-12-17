import { Tabs } from "expo-router/js-tabs";
import { useCart } from "@/api/hooks";
import { Icon, type IconName } from "@/components/ui";
import { t } from "@/i18n";
import { useTheme } from "@/lib/theme";

/** In a browser the native tab bar would sit on top of the page, so use a bottom bar drawn in JS. */
export default function Tabs_() {
  const { colors } = useTheme();
  const { data: cart } = useCart();
  const units = (cart?.items ?? []).reduce((n, i) => n + i.quantity, 0);
  const icon = (name: IconName) => function TabIcon({ color }: { color: unknown }) {
    return <Icon name={name} size={22} color={String(color)} />;
  };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.dimmed,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("Shop"), tabBarIcon: icon("home") }} />
      <Tabs.Screen name="recipes" options={{ title: t("Recipes"), tabBarIcon: icon("recipes") }} />
      <Tabs.Screen name="cart" options={{ title: t("Basket"), tabBarIcon: icon("basket"), tabBarBadge: units > 0 ? units : undefined }} />
      <Tabs.Screen name="orders" options={{ title: t("Orders"), tabBarIcon: icon("orders") }} />
      <Tabs.Screen name="account" options={{ title: t("Account"), tabBarIcon: icon("account") }} />
    </Tabs>
  );
}

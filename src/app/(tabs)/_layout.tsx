import { NativeTabs } from "expo-router/native-tabs";
import { useCart } from "@/api/hooks";
import { t } from "@/i18n";
import { useTheme } from "@/lib/theme";

export default function Tabs() {
  const { colors } = useTheme();
  const { data: cart } = useCart();
  const units = (cart?.items ?? []).reduce((n, i) => n + i.quantity, 0);
  return (
    <NativeTabs backgroundColor={colors.bg} tintColor={colors.brand} labelStyle={{ selected: { color: colors.brand } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t("Shop")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} md="storefront" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="recipes">
        <NativeTabs.Trigger.Label>{t("Recipes")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="fork.knife" md="cooking" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="cart">
        <NativeTabs.Trigger.Label>{t("Basket")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "basket", selected: "basket.fill" }} md="shopping_basket" />
        {units > 0 && <NativeTabs.Trigger.Badge>{String(units)}</NativeTabs.Trigger.Badge>}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="orders">
        <NativeTabs.Trigger.Label>{t("Orders")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet.rectangle" md="receipt_long" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>{t("Account")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

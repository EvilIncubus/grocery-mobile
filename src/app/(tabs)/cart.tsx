import { router } from "expo-router";
import { Alert, Pressable, View } from "react-native";
import { errorText } from "@/api/client";
import { useCart, useRemoveFromCart, useSetQuantity } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { Button, Card, Empty, Icon, Loading, ProductImage, Row, Text } from "@/components/ui";
import { plural, t, tr } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/lib/theme";

const FREE_FROM = 35;
const FEE = 3.99;

export default function CartTab() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { data: cart, isLoading, refetch, isRefetching } = useCart();
  const setQty = useSetQuantity();
  const remove = useRemoveFromCart();

  if (!user) {
    return (
      <Screen tab title={t("Your basket")}>
        <Empty title={t("Log in to")} text={t("Pick up right where you left off.")} action={<Button title={t("Log in")} onPress={() => router.push("/login")} />} />
      </Screen>
    );
  }
  if (isLoading) return <Loading />;
  const items = cart?.items ?? [];
  const units = items.reduce((n, i) => n + i.quantity, 0);
  const total = cart?.total ?? 0;
  const toFree = Math.max(0, FREE_FROM - total);
  const change = (id: number, quantity: number) =>
    (quantity <= 0 ? remove.mutateAsync(id) : setQty.mutateAsync({ id, quantity })).catch((e) => Alert.alert(errorText(e, t("Couldn't update status"))));

  return (
    <Screen tab eyebrow={t("Your basket")} title={`${t("Almost")} ${t("yours")}`} onRefresh={refetch} refreshing={isRefetching}>
      {items.length === 0 ? (
        <Empty title={t("Your basket is empty")} text={t("The shelves are full of good things. Add a few and they will wait for you here.")} action={<Button title={t("Start shopping")} onPress={() => router.navigate("/")} />} />
      ) : (
        <>
          <Text kind="dimmed">
            {units} {plural(units, "item", "items")}
          </Text>
          {items.map((item, i) => (
            <Card key={item.id} style={{ padding: 12 }}>
              <Row>
                <Pressable onPress={() => router.push(`/product/${item.productId}`)}>
                  <ProductImage url={item.imageUrl} size={64} index={i} />
                </Pressable>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontWeight: "700" }} lines={2}>
                    {tr(item.productName)}
                  </Text>
                  <Text kind="dimmed">{formatMoney(item.unitPrice)}</Text>
                  {!!item.dealQuantity && (
                    <Text kind="small" style={{ color: colors.accent }}>
                      {item.dealQuantity} × {formatMoney(item.dealPrice ?? 0)} {t("rescue deal")}
                    </Text>
                  )}
                </View>
                <View style={{ alignItems: "flex-end", gap: 8 }}>
                  <Text style={{ fontWeight: "800" }}>{formatMoney(item.lineTotal)}</Text>
                  <Row style={{ gap: 6 }}>
                    <Stepper icon={item.quantity === 1 ? "trash" : "minus"} label={t("One less {0}", tr(item.productName))} onPress={() => change(item.id, item.quantity - 1)} />
                    <Text style={{ minWidth: 22, textAlign: "center", fontWeight: "700" }}>{item.quantity}</Text>
                    <Stepper icon="plus" label={t("One more {0}", tr(item.productName))} onPress={() => change(item.id, item.quantity + 1)} />
                  </Row>
                </View>
              </Row>
            </Card>
          ))}
          <Card style={{ gap: 10 }}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text kind="dimmed">{t("Items ({0})", units)}</Text>
              <Text>{formatMoney(total)}</Text>
            </Row>
            <Row style={{ justifyContent: "space-between" }}>
              <Text kind="dimmed">{t("Delivery")}</Text>
              <Text>{toFree > 0 ? formatMoney(FEE) : t("Free")}</Text>
            </Row>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" }}>
              <View style={{ width: `${Math.min(100, (100 * total) / FREE_FROM)}%`, height: "100%", backgroundColor: toFree > 0 ? colors.accent : colors.brand }} />
            </View>
            <Text kind="small" style={{ color: colors.dimmed }}>
              {toFree > 0 ? t("Add {0} more for free delivery", formatMoney(toFree)) : t("You've got free delivery")}
            </Text>
            <Button title={t("Checkout")} kind="accent" onPress={() => router.push("/checkout")} />
          </Card>
        </>
      )}
    </Screen>
  );
}

function Stepper({ icon, label, onPress }: { icon: "plus" | "minus" | "trash"; label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityLabel={label} onPress={onPress} hitSlop={6} style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }}>
      <Icon name={icon} size={14} />
    </Pressable>
  );
}

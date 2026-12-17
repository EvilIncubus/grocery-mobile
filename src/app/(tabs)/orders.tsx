import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useMyOrders } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { statusColor, statusLabel } from "@/components/status";
import { Button, Card, Empty, Icon, Loading, ProductImage, Row, Text } from "@/components/ui";
import { plural, t } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/format";

export default function Orders() {
  const { user } = useAuth();
  const { data, isLoading, refetch, isRefetching } = useMyOrders();
  if (!user) {
    return (
      <Screen tab title={`${t("My")} ${t("orders")}`}>
        <Empty title={t("No orders yet")} text={t("When you place an order it will show up here, with its status from payment to delivery.")} action={<Button title={t("Log in")} onPress={() => router.push("/login")} />} />
      </Screen>
    );
  }
  const orders = data?.content ?? [];
  return (
    <Screen tab eyebrow={t("Your account")} title={`${t("My")} ${t("orders")}`} onRefresh={refetch} refreshing={isRefetching}>
      {isLoading && <Loading />}
      {!isLoading && orders.length === 0 && <Empty title={t("No orders yet")} text={t("When you place an order it will show up here, with its status from payment to delivery.")} />}
      {orders.map((o) => (
        <Pressable key={o.id} onPress={() => router.push(`/order/${o.id}`)}>
          <Card style={{ gap: 10 }}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "800" }}>{t("Order #{0}", o.id)}</Text>
              <View style={{ backgroundColor: statusColor(o.status) + "22", borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 }}>
                <Text kind="small" style={{ color: statusColor(o.status), fontWeight: "700" }}>
                  {statusLabel(o.status)}
                </Text>
              </View>
            </Row>
            <Row style={{ gap: 6 }}>
              {o.items.slice(0, 5).map((item, i) => (
                <ProductImage key={i} url={item.imageUrl} size={40} index={i} />
              ))}
            </Row>
            <Row style={{ justifyContent: "space-between" }}>
              <Text kind="dimmed">
                {formatDate(o.createdAt)} · {o.items.length} {plural(o.items.length, "product", "products")}
              </Text>
              <Row style={{ gap: 4 }}>
                <Text style={{ fontWeight: "800" }}>{formatMoney(o.totalPrice)}</Text>
                <Icon name="chevron" size={14} />
              </Row>
            </Row>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

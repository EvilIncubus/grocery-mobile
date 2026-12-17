import { router, useLocalSearchParams } from "expo-router";
import { Alert, View } from "react-native";
import { errorText } from "@/api/client";
import { useCancelOrder, useOrder, usePay, useReorder } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { statusColor, statusLabel } from "@/components/status";
import { Button, Card, Icon, Loading, ProductImage, Row, Text } from "@/components/ui";
import { t, tr } from "@/i18n";
import { formatDate, formatDay, formatMoney } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import type { OrderStatus } from "@/types";

const TRACK: { status: OrderStatus; label: string }[] = [
  { status: "PENDING_PAYMENT", label: "Placed" },
  { status: "CONFIRMED", label: "Payment received" },
  { status: "PROCESSING", label: "Packing" },
  { status: "SHIPPED", label: "On the way" },
  { status: "DELIVERED", label: "Delivered" },
];

export default function OrderScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { colors } = useTheme();
  const { data: o, refetch, isRefetching } = useOrder(id);
  const cancel = useCancelOrder();
  const reorder = useReorder();
  const pay = usePay();
  if (!o) return <Loading />;
  const reached = TRACK.findIndex((s) => s.status === (o.status === "NEW" ? "PENDING_PAYMENT" : o.status));
  const cancellable = !["SHIPPED", "DELIVERED", "CANCELLED"].includes(o.status);

  return (
    <Screen eyebrow={t("Placed {0}", formatDate(o.createdAt))} title={t("Order #{0}", o.id)} onRefresh={refetch} refreshing={isRefetching}>
      <View style={{ alignSelf: "flex-start", backgroundColor: statusColor(o.status) + "22", borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 }}>
        <Text style={{ color: statusColor(o.status), fontWeight: "800" }}>{statusLabel(o.status)}</Text>
      </View>
      {o.status !== "CANCELLED" && (
        <Card style={{ gap: 12 }}>
          {TRACK.map((s, i) => (
            <Row key={s.status}>
              <Icon name="check" size={20} color={i <= reached ? colors.brand : colors.border} />
              <Text style={{ fontWeight: i === reached ? "800" : "500", color: i <= reached ? colors.text : colors.dimmed }}>{t(s.label)}</Text>
            </Row>
          ))}
          {o.deliveryDate && o.deliverySlot && (
            <Row style={{ gap: 6 }}>
              <Icon name="clock" size={16} color={colors.dimmed} />
              <Text kind="dimmed">
                {formatDay(o.deliveryDate)} · {o.deliverySlot.replace("-", "–")}
              </Text>
            </Row>
          )}
        </Card>
      )}
      <Card style={{ gap: 10 }}>
        <Text kind="heading">{t("Items")}</Text>
        {o.items.map((item, i) => (
          <Row key={i}>
            <ProductImage url={item.imageUrl} size={44} index={i} />
            <View style={{ flex: 1 }}>
              <Text kind="small" style={{ fontWeight: "600" }}>
                {item.quantity} × {tr(item.productName)}
              </Text>
              {item.regularPrice != null && <Text kind="small" style={{ color: colors.accent }}>{t("rescue deal")}</Text>}
            </View>
            <Text kind="small">{formatMoney(item.lineTotal)}</Text>
          </Row>
        ))}
        <View style={{ height: 1, backgroundColor: colors.border }} />
        {o.subtotal != null && <Line label={t("Items")} value={formatMoney(o.subtotal)} />}
        {!!o.discount && <Line label={t("Discount ({0})", o.promoCode)} value={`−${formatMoney(o.discount)}`} />}
        {o.subtotal != null && <Line label={t("Delivery")} value={o.deliveryFee ? formatMoney(o.deliveryFee) : t("Free")} />}
        <Line label={t("Total")} value={formatMoney(o.totalPrice)} strong />
      </Card>
      {o.status === "PENDING_PAYMENT" && (
        <Button title={t("Pay now")} kind="accent" loading={pay.isPending} onPress={() => pay.mutate({ orderId: o.id, method: "CARD" }, { onError: (e) => Alert.alert(errorText(e, t("Payment failed"))) })} />
      )}
      <Button
        title={t("Order these again")}
        icon="basket"
        loading={reorder.isPending}
        onPress={() => reorder.mutate(o.id, { onSuccess: () => router.navigate("/cart"), onError: (e) => Alert.alert(errorText(e, t("Couldn't add to cart"))) })}
      />
      {cancellable && (
        <Button
          title={t("Cancel order")}
          kind="danger"
          loading={cancel.isPending}
          onPress={() =>
            Alert.alert(t("Cancel order"), t("Order #{0}", o.id), [
              { text: t("Cancel"), style: "cancel" },
              { text: t("Confirm"), style: "destructive", onPress: () => cancel.mutate(o.id, { onError: (e) => Alert.alert(errorText(e, t("This order can no longer be cancelled."))) }) },
            ])
          }
        />
      )}
    </Screen>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Row style={{ justifyContent: "space-between" }}>
      <Text kind={strong ? "body" : "dimmed"} style={strong ? { fontWeight: "800" } : undefined}>{label}</Text>
      <Text style={strong ? { fontWeight: "800" } : undefined}>{value}</Text>
    </Row>
  );
}

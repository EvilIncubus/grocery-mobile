import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { ApiError, errorText } from "@/api/client";
import { useAddAddress, useAddresses, useCart, usePay, usePlaceOrder, useQuote, useSlots } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { Button, Card, Empty, Field, Loading, Row, Text } from "@/components/ui";
import { t, tr } from "@/i18n";
import { formatDay, formatMoney } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import type { PaymentMethod } from "@/types";

export default function Checkout() {
  const { colors } = useTheme();
  const cart = useCart();
  const addresses = useAddresses();
  const slots = useSlots();
  const [addressId, setAddressId] = useState<number | null>(null);
  const [slot, setSlot] = useState<{ date: string; slot: string } | null>(null);
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("CARD");
  const [adding, setAdding] = useState(false);
  const quote = useQuote(promo, cart.data?.total ?? 0);
  const place = usePlaceOrder();
  const pay = usePay();

  // first address and first free slot until the shopper picks something else
  const chosenAddress = addressId ?? addresses.data?.[0]?.id ?? null;
  const chosenSlot = slot ?? slots.data?.find((s) => s.available > 0) ?? null;
  const promoError = promo && quote.error ? errorText(quote.error, t("This promo code is not valid")) : null;

  const days = useMemo(() => [...new Set((slots.data ?? []).map((s) => s.date))], [slots.data]);
  if (cart.isLoading || addresses.isLoading) return <Loading />;
  if (!cart.data?.items.length) return <Empty title={t("Nothing to check out yet")} text={t("Your basket is empty. Add something tasty first.")} />;

  const submit = async () => {
    if (!chosenAddress) return Alert.alert(t("Please choose a delivery address."));
    try {
      const order = await place.mutateAsync({ addressId: chosenAddress, deliveryDate: chosenSlot?.date, deliverySlot: chosenSlot?.slot, promoCode: promoError ? undefined : (promo ?? undefined) });
      await pay.mutateAsync({ orderId: order.id, method });
      router.replace(`/order/${order.id}`);
    } catch (e) {
      Alert.alert(errorText(e, e instanceof ApiError && e.status === 409 ? t("An item in your cart is no longer available.") : t("Couldn't place the order. Please try again.")));
    }
  };

  const q = quote.data;
  return (
    <Screen eyebrow={t("Checkout")} title={`${t("Where should it")} ${t("go?")}`}>
      <Card style={{ gap: 10 }}>
        <Text kind="heading">{t("Delivery address")}</Text>
        {(addresses.data ?? []).map((a) => (
          <Choice key={a.id} on={a.id === chosenAddress} onPress={() => setAddressId(a.id)}>
            <Text style={{ fontWeight: "600" }}>
              {a.street} {a.houseNumber}
              {a.apartment ? t(", apt {0}", a.apartment) : ""}
            </Text>
            <Text kind="dimmed">
              {a.city} {a.postalCode}
            </Text>
          </Choice>
        ))}
        {adding ? <AddressForm onDone={(id) => { setAdding(false); if (id) setAddressId(id); }} /> : <Button title={t("Add new")} kind="outline" icon="plus" onPress={() => setAdding(true)} />}
      </Card>

      <Card style={{ gap: 10 }}>
        <Text kind="heading">{t("Delivery time")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {days.map((day) => (
            <View key={day} style={{ gap: 6, width: 132 }}>
              <Text kind="small" style={{ fontWeight: "700" }}>
                {formatDay(day)}
              </Text>
              {slots.data!.filter((s) => s.date === day).map((s) => (
                <Choice key={s.slot} on={chosenSlot?.date === s.date && chosenSlot.slot === s.slot} disabled={s.available === 0} onPress={() => setSlot(s)}>
                  <Text kind="small" style={{ fontWeight: "600" }}>{s.slot.replace("-", "–")}</Text>
                  <Text kind="small" style={{ color: colors.dimmed }}>{s.available === 0 ? t(" · full").replace(" · ", "") : t(" · {0} left", s.available).replace(" · ", "")}</Text>
                </Choice>
              ))}
            </View>
          ))}
        </ScrollView>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text kind="heading">{t("Your order")}</Text>
        {cart.data.items.map((i) => (
          <Row key={i.id} style={{ justifyContent: "space-between" }}>
            <Text kind="small" style={{ flex: 1 }} lines={1}>
              {i.quantity} × {tr(i.productName)}
            </Text>
            <Text kind="small">{formatMoney(i.lineTotal)}</Text>
          </Row>
        ))}
        <Row>
          <View style={{ flex: 1 }}>
            <Field label={t("Promo code")} value={promoInput} onChangeText={setPromoInput} autoCapitalize="characters" placeholder={t("Enter")} />
          </View>
          <Button style={{ marginTop: 24 }} kind="outline" title={promo ? t("Remove") : t("Apply")} onPress={() => (promo ? (setPromo(null), setPromoInput("")) : setPromo(promoInput.trim().toUpperCase() || null))} />
        </Row>
        {promoError && <Text kind="small" style={{ color: colors.danger }}>{promoError}</Text>}
        {q && (
          <View style={{ gap: 6 }}>
            <Line label={t("Items")} value={formatMoney(q.subtotal)} />
            {q.discount > 0 && !promoError && <Line label={t("Discount ({0})", q.promoCode)} value={`−${formatMoney(q.discount)}`} />}
            <Line label={t("Delivery")} value={q.deliveryFee > 0 ? formatMoney(q.deliveryFee) : t("Free")} />
            <Line label={t("Total")} value={formatMoney(q.total)} strong />
          </View>
        )}
      </Card>

      <Card style={{ gap: 10 }}>
        <Text kind="heading">{t("Payment method")}</Text>
        <Row>
          {(["CARD", "CASH"] as PaymentMethod[]).map((m) => (
            <View key={m} style={{ flex: 1 }}>
              <Choice on={method === m} onPress={() => setMethod(m)}>
                <Text style={{ fontWeight: "700" }}>{m === "CARD" ? t("Card") : t("Cash")}</Text>
                <Text kind="small" style={{ color: colors.dimmed }}>{m === "CARD" ? t("Visa, Mastercard") : t("Pay on delivery")}</Text>
              </Choice>
            </View>
          ))}
        </Row>
        <Text kind="small" style={{ color: colors.dimmed }}>{t("Simulated payment, no real charge")}</Text>
      </Card>

      <Button title={q ? t("Pay {0}", formatMoney(q.total)) : t("Place order")} kind="accent" loading={place.isPending || pay.isPending} onPress={submit} />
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

function Choice({ on, onPress, disabled, children }: { on: boolean; onPress: () => void; disabled?: boolean; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={{ padding: 12, borderRadius: 16, borderWidth: on ? 2 : 1, borderColor: on ? colors.brand : colors.border, backgroundColor: on ? colors.brandSoft : "transparent", opacity: disabled ? 0.4 : 1 }}
    >
      {children}
    </Pressable>
  );
}

function AddressForm({ onDone }: { onDone: (id?: number) => void }) {
  const add = useAddAddress();
  const [f, setF] = useState({ city: "", street: "", houseNumber: "", apartment: "", postalCode: "" });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const ok = f.city && f.street && f.houseNumber && f.postalCode;
  return (
    <View style={{ gap: 10 }}>
      <Field label={t("City")} value={f.city} onChangeText={set("city")} />
      <Field label={t("Street")} value={f.street} onChangeText={set("street")} />
      <Row>
        <View style={{ flex: 1 }}><Field label={t("House number")} value={f.houseNumber} onChangeText={set("houseNumber")} /></View>
        <View style={{ flex: 1 }}><Field label={t("Apartment")} value={f.apartment} onChangeText={set("apartment")} /></View>
      </Row>
      <Field label={t("Postal code")} value={f.postalCode} onChangeText={set("postalCode")} />
      <Row>
        <Button style={{ flex: 1 }} kind="outline" title={t("Cancel")} onPress={() => onDone()} />
        <Button
          style={{ flex: 1 }}
          title={t("Save")}
          disabled={!ok}
          loading={add.isPending}
          onPress={() => add.mutate({ ...f, apartment: f.apartment || undefined }, { onSuccess: (a) => onDone(a.id), onError: (e) => Alert.alert(errorText(e, t("Couldn't save"))) })}
        />
      </Row>
    </View>
  );
}

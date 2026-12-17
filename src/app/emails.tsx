import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useEmails, type Email } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { Card, Empty, Icon, Loading, Row, Text } from "@/components/ui";
import { locale, t } from "@/i18n";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/lib/theme";

const SUBJECT: Record<string, string> = {
  ORDER_PLACED: "We've got your order #{0}",
  PAYMENT_RECEIVED: "Payment received for order #{0}",
  PAYMENT_FAILED: "Payment failed for order #{0}",
  PACKING: "Order #{0} is being packed",
  ON_THE_WAY: "Order #{0} is on the way",
  DELIVERED: "Order #{0} was delivered",
  CANCELLED: "Order #{0} was cancelled",
};

const BODY: Record<string, (e: Email) => string> = {
  ORDER_PLACED: (e) => t("Your order comes to {0}. Pay when you're ready and we'll start packing.", formatMoney(e.total)),
  PAYMENT_RECEIVED: (e) => t("Thank you, {0} arrived safely. We'll pick your groceries next.", formatMoney(e.total)),
  PAYMENT_FAILED: () => t("The payment didn't go through. Your order is saved, so you can try again from your orders page."),
  PACKING: () => t("Someone is picking your groceries by hand right now."),
  ON_THE_WAY: () => t("Your bags have left the shop. See you at the door."),
  DELIVERED: () => t("Enjoy! If something was especially good, leave it a review."),
  CANCELLED: (e) => t("The order for {0} is cancelled. Any payment has been refunded.", formatMoney(e.total)),
};

export default function Emails() {
  const { colors } = useTheme();
  const { data, isLoading, refetch, isRefetching } = useEmails();
  if (isLoading) return <Loading />;
  if (!data?.length) return <Empty title={t("No emails yet. Place an order and they will show up here.")} />;
  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      {data.map((e) => (
        <Pressable key={e.id} onPress={() => router.push(`/order/${e.orderId}`)}>
          <Card style={{ gap: 6 }}>
            <Row style={{ alignItems: "flex-start" }}>
              <Icon name="mail" color={colors.brand} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontWeight: "700" }}>{t(SUBJECT[e.kind] ?? "Order #{0}", e.orderId)}</Text>
                <Text kind="small" style={{ color: colors.dimmed }}>
                  {new Date(e.createdAt).toLocaleString(locale(), { dateStyle: "medium", timeStyle: "short" })}
                </Text>
                <Text kind="small">{BODY[e.kind]?.(e)}</Text>
              </View>
            </Row>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

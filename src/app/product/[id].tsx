import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, TextInput, View } from "react-native";
import { errorText } from "@/api/client";
import { useAddToCart, useFavourites, useProduct, useReviews, useSaveReview, useToggleFavourite } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { Button, Card, Icon, Loading, ProductImage, Row, Stars, Text } from "@/components/ui";
import { t, tr } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { formatDate, formatMoney, dealDayLabel } from "@/lib/format";
import { useTheme } from "@/lib/theme";

export default function ProductScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { colors } = useTheme();
  const { user } = useAuth();
  const { data: p } = useProduct(id);
  const reviews = useReviews(id);
  const favourites = useFavourites();
  const toggle = useToggleFavourite();
  const add = useAddToCart();
  const [qty, setQty] = useState(1);
  if (!p) return <Loading />;
  const fav = !!favourites.data?.some((f) => f.id === p.id);
  const soldOut = p.availableQuantity <= 0 || p.status === "INACTIVE";
  const customer = user?.role === "CUSTOMER";

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: customer
            ? () => (
                <Pressable hitSlop={10} accessibilityLabel={fav ? t("Remove {0} from favourites", tr(p.name)) : t("Add {0} to favourites", tr(p.name))} onPress={() => toggle.mutate({ productId: p.id, on: !fav })}>
                  <Icon name={fav ? "heart" : "heartOutline"} color={fav ? "#E2265E" : colors.text} size={22} />
                </Pressable>
              )
            : undefined,
        }}
      />
      <Screen>
        <View style={{ alignItems: "center" }}>
          <ProductImage url={p.imageUrl} size={260} index={p.id} />
        </View>
        <Text kind="label">{tr(p.vendor.name)}</Text>
        <Text kind="title">{tr(p.name)}</Text>
        <Stars rating={p.rating} count={p.reviewCount} />
        <Text kind="dimmed">{tr(p.description)}</Text>
        <Row style={{ alignItems: "flex-end" }}>
          <Text kind="price" style={{ fontSize: 34, color: p.deal ? colors.accent : colors.brand }}>
            {formatMoney(p.deal ? p.deal.price : p.price)}
          </Text>
          {p.deal && <Text style={{ color: colors.dimmed, textDecorationLine: "line-through", marginBottom: 6 }}>{formatMoney(p.price)}</Text>}
        </Row>
        {p.deal && (
          <Card style={{ backgroundColor: colors.accentSoft, borderColor: colors.accent }}>
            <Text style={{ fontWeight: "700", color: colors.accent }}>{t("Rescue deal: {0}% off", p.deal.percent)}</Text>
            <Text kind="small">
              {t(
                p.deal.quantity === 1
                  ? "{0} unit is best used by {1}, so it costs {2} instead of {3}. Any more come at the regular price."
                  : "{0} units are best used by {1}, so they cost {2} instead of {3}. Any more come at the regular price.",
                p.deal.quantity,
                dealDayLabel(p.deal.until),
                formatMoney(p.deal.price),
                formatMoney(p.price),
              )}
            </Text>
          </Card>
        )}
        {soldOut ? (
          <Card>
            <Text kind="dimmed">{t("This product is currently unavailable for purchase.")}</Text>
          </Card>
        ) : (
          <Row>
            <Row style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 6, height: 50 }}>
              <Pressable accessibilityLabel={t("Fewer")} hitSlop={6} onPress={() => setQty(Math.max(1, qty - 1))} style={{ padding: 8 }}>
                <Icon name="minus" size={16} />
              </Pressable>
              <Text style={{ minWidth: 24, textAlign: "center", fontWeight: "700" }}>{qty}</Text>
              <Pressable accessibilityLabel={t("More")} hitSlop={6} onPress={() => setQty(Math.min(p.availableQuantity, qty + 1))} style={{ padding: 8 }}>
                <Icon name="plus" size={16} />
              </Pressable>
            </Row>
            <Button
              style={{ flex: 1 }}
              kind="accent"
              icon="basket"
              title={t("Add · {0}", formatMoney((p.deal ? p.deal.price : p.price) * qty))}
              loading={add.isPending}
              onPress={() => {
                if (!user) return router.push("/login");
                add.mutate(
                  { productId: p.id, quantity: qty },
                  { onSuccess: () => Alert.alert(t("Added to your basket"), `${qty} × ${tr(p.name)}`), onError: (e) => Alert.alert(errorText(e, t("Couldn't add to cart"))) },
                );
              }}
            />
          </Row>
        )}
        <Text kind="dimmed">{t("In stock")}: {p.availableQuantity}</Text>
        <Text kind="heading" style={{ marginTop: 10 }}>
          {t("What shoppers")} {t("say")}
        </Text>
        {reviews.data?.canReview && <ReviewForm productId={p.id} />}
        {(reviews.data?.reviews ?? []).length === 0 && <Text kind="dimmed">{t("No reviews yet. Be the first.")}</Text>}
        {(reviews.data?.reviews ?? []).slice(0, 15).map((r) => (
          <Card key={r.id} style={{ gap: 4 }}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={{ fontWeight: "700" }}>{r.mine ? t("You") : r.author}</Text>
              <Text kind="small" style={{ color: colors.dimmed }}>
                {formatDate(r.createdAt)}
              </Text>
            </Row>
            <Text style={{ color: colors.accent }}>{"★".repeat(r.rating) + "☆".repeat(5 - r.rating)}</Text>
            {r.comment && <Text kind="small">{tr(r.comment)}</Text>}
          </Card>
        ))}
      </Screen>
    </>
  );
}

function ReviewForm({ productId }: { productId: number }) {
  const { colors } = useTheme();
  const save = useSaveReview(productId);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  return (
    <Card style={{ gap: 10 }}>
      <Text style={{ fontWeight: "700" }}>{t("You bought this. How was it?")}</Text>
      <Row style={{ gap: 4 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setRating(n)} hitSlop={4}>
            <Text style={{ fontSize: 28, color: n <= rating ? colors.accent : colors.border }}>★</Text>
          </Pressable>
        ))}
      </Row>
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder={t("A few words (optional)")}
        placeholderTextColor={colors.dimmed}
        multiline
        style={{ minHeight: 70, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12, color: colors.text }}
      />
      <Button
        title={t("Post review")}
        loading={save.isPending}
        onPress={() =>
          save.mutate(
            { rating, comment: comment.trim() || undefined },
            { onSuccess: () => Alert.alert(t("Thanks for your review")), onError: (e) => Alert.alert(errorText(e, t("Couldn't save the review"))) },
          )
        }
      />
    </Card>
  );
}

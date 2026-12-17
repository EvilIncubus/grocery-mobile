import { router, useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";
import { useRecipe } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { Button, Card, Loading, ProductImage, Row, Text } from "@/components/ui";
import { t, tr } from "@/i18n";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { useRecipeToBasket } from "@/components/useRecipeToBasket";

export default function RecipeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useTheme();
  const { data: r } = useRecipe(slug);
  const basket = useRecipeToBasket();
  if (!r) return <Loading />;
  return (
    <Screen eyebrow={t("Recipe")} title={tr(r.title)}>
      <Text kind="dimmed">{tr(r.description)}</Text>
      <Text kind="dimmed">
        {t("{0} min", r.minutes)} · {t("serves {0}", r.servings)}
      </Text>
      <Card style={{ gap: 14 }}>
        <Text kind="heading">{t("Method")}</Text>
        {r.steps.map((step, i) => (
          <Row key={i} style={{ alignItems: "flex-start" }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.brandSoft, alignItems: "center", justifyContent: "center" }}>
              <Text kind="small" style={{ fontWeight: "800", color: colors.brand }}>
                {i + 1}
              </Text>
            </View>
            <Text style={{ flex: 1 }}>{tr(step)}</Text>
          </Row>
        ))}
      </Card>
      <Card style={{ gap: 12 }}>
        <Text kind="heading">{t("What you need")}</Text>
        {r.ingredients.map(({ product, quantity }, i) => (
          <Pressable key={product.id} onPress={() => router.push(`/product/${product.id}`)}>
            <Row>
              <ProductImage url={product.imageUrl} size={48} index={i} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "600" }}>
                  {quantity > 1 ? `${quantity} × ` : ""}
                  {tr(product.name)}
                </Text>
                {product.availableQuantity < quantity && <Text kind="small" style={{ color: colors.accent }}>{t("Sold out")}</Text>}
              </View>
              <Text style={{ fontWeight: "700" }}>{formatMoney(product.price * quantity)}</Text>
            </Row>
          </Pressable>
        ))}
      </Card>
      <Button title={t("Add all · {0}", formatMoney(r.total))} kind="accent" icon="basket" onPress={() => basket.add(r.slug, r.title)} loading={basket.pending} />
    </Screen>
  );
}

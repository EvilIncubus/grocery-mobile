import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { useRecipes } from "@/api/hooks";
import { Screen } from "@/components/Screen";
import { useRecipeToBasket } from "@/components/useRecipeToBasket";
import { Button, Card, Icon, Loading, ProductImage, Row, Text } from "@/components/ui";
import { t, tr } from "@/i18n";
import { formatMoney } from "@/lib/format";
import { useTheme } from "@/lib/theme";

export default function Recipes() {
  const { colors } = useTheme();
  const { data, isLoading, refetch, isRefetching } = useRecipes();
  const basket = useRecipeToBasket();
  return (
    <Screen tab eyebrow={t("Kitchen")} title={`${t("Cook")} ${t("something good")}`} onRefresh={refetch} refreshing={isRefetching}>
      <Text kind="dimmed">{t("Pick a recipe and put everything it needs in your basket with one tap.")}</Text>
      {isLoading && <Loading />}
      {(data ?? []).map((r, i) => (
        <Pressable key={r.slug} onPress={() => router.push(`/recipe/${r.slug}`)}>
          <Card style={{ gap: 12 }}>
            <Row>
              {r.ingredients.slice(0, 4).map((ing, j) => (
                <ProductImage key={ing.product.id} url={ing.product.imageUrl} size={54} index={i + j} />
              ))}
            </Row>
            <Text kind="heading">{tr(r.title)}</Text>
            <Text kind="dimmed">{tr(r.description)}</Text>
            <Row style={{ gap: 14 }}>
              <Row style={{ gap: 4 }}>
                <Icon name="clock" size={14} color={colors.dimmed} />
                <Text kind="dimmed">{t("{0} min", r.minutes)}</Text>
              </Row>
              <Text kind="dimmed">{t("serves {0}", r.servings)}</Text>
              <Text kind="dimmed">{t("{0} ingredients", r.ingredients.length)}</Text>
            </Row>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text kind="price">{formatMoney(r.total)}</Text>
              <Button title={t("Add all")} kind="accent" icon="plus" onPress={() => basket.add(r.slug, r.title)} loading={basket.pending} />
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

import { router } from "expo-router";
import { useWindowDimensions, View } from "react-native";
import { useFavourites } from "@/api/hooks";
import { ProductCard } from "@/components/ProductCard";
import { Screen } from "@/components/Screen";
import { Button, Empty, Loading } from "@/components/ui";
import { t } from "@/i18n";

export default function Favourites() {
  const { width } = useWindowDimensions();
  const { data, isLoading, refetch, isRefetching } = useFavourites();
  const cardWidth = (Math.min(width, 700) - 32 - 12) / 2;
  if (isLoading) return <Loading />;
  if (!data?.length)
    return <Empty title={t("No favourites yet")} text={t("Tap the heart on any product and it will wait for you here.")} action={<Button title={t("Browse the shop")} onPress={() => router.navigate("/")} />} />;
  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {data.map((p, i) => (
          <ProductCard key={p.id} product={p} width={cardWidth} index={i} />
        ))}
      </View>
    </Screen>
  );
}

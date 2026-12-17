import { useState } from "react";
import { FlatList, Pressable, ScrollView, TextInput, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAisles, useDeals, useProducts } from "@/api/hooks";
import { ProductCard } from "@/components/ProductCard";
import { Empty, Icon, Loading, Text } from "@/components/ui";
import { plural, t, tr } from "@/i18n";
import { useTheme } from "@/lib/theme";

export default function Shop() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const [aisle, setAisle] = useState<number | undefined>();
  const products = useProducts({ q: q || undefined, categoryId: aisle });
  const deals = useDeals();
  const aisles = useAisles();
  const cardWidth = (Math.min(width, 700) - 16 * 2 - 12) / 2;
  const items = products.data?.pages.flatMap((p) => p.content) ?? [];
  const browsing = !q && aisle === undefined;

  const header = (
    <View style={{ gap: 16, paddingBottom: 12 }}>
      <View style={{ backgroundColor: colors.brandDeep, borderRadius: 28, padding: 22, gap: 8 }}>
        <Text kind="label" style={{ color: "#FFC799" }}>
          Groceries Story
        </Text>
        <Text kind="title" style={{ color: "#FBF8F2" }}>
          {t("Good food,")} {t("gathered")} {t("daily.")}
        </Text>
        <Text style={{ color: "#CFE0D5", fontSize: 14 }}>{t("Fill a basket in a minute, check out in two taps.")}</Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 14 }}>
        <Icon name="search" size={18} color={colors.dimmed} />
        <TextInput
          value={typed}
          onChangeText={setTyped}
          onSubmitEditing={() => setQ(typed.trim())}
          returnKeyType="search"
          placeholder={t("Search milk, croissants, peaches…")}
          placeholderTextColor={colors.dimmed}
          style={{ flex: 1, paddingVertical: 12, fontSize: 16, color: colors.text }}
        />
        {!!typed && (
          <Pressable
            hitSlop={10}
            accessibilityLabel={t("Clear search")}
            onPress={() => {
              setTyped("");
              setQ("");
            }}
          >
            <Icon name="close" size={16} color={colors.dimmed} />
          </Pressable>
        )}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {[{ id: undefined as number | undefined, name: "All" }, ...(aisles.data ?? [])].map((c) => {
          const on = aisle === c.id;
          return (
            <Pressable
              key={c.id ?? 0}
              onPress={() => setAisle(c.id)}
              style={{ paddingHorizontal: 16, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: on ? colors.brand : colors.border, backgroundColor: on ? colors.brand : colors.surface }}
            >
              <Text kind="small" style={{ fontWeight: "700", color: on ? "#fff" : colors.text }}>
                {c.id === undefined ? t("All") : tr(c.name)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {browsing && (deals.data ?? []).length > 0 && (
        <View style={{ gap: 10 }}>
          <Text kind="label">{t("Rescue deals")}</Text>
          <Text kind="heading">{t("Good food,")} {t("best eaten soon")}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {deals.data!.map((p, i) => (
              <ProductCard key={p.id} product={p} width={170} index={i + 2} />
            ))}
          </ScrollView>
        </View>
      )}
      <Text kind="heading" style={{ marginTop: 4 }}>
        {q ? t("Results for “{0}”", q) : aisle !== undefined ? tr(aisles.data?.find((a) => a.id === aisle)?.name) : t("Everything in store")}
      </Text>
      {products.data && (
        <Text kind="dimmed">
          {products.data.pages[0].totalElements} {plural(products.data.pages[0].totalElements, "product", "products")}
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={items}
        keyExtractor={(p) => String(p.id)}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
        ListHeaderComponent={header}
        renderItem={({ item, index }) => <ProductCard product={item} width={cardWidth} index={index} />}
        onEndReached={() => products.hasNextPage && !products.isFetchingNextPage && products.fetchNextPage()}
        onEndReachedThreshold={0.6}
        refreshing={products.isRefetching && !products.isFetchingNextPage}
        onRefresh={() => {
          products.refetch();
          deals.refetch();
        }}
        ListEmptyComponent={products.isLoading ? <Loading /> : <Empty title={t("Nothing on this shelf")} text={t("Try a different word, or clear the filters to see everything.")} />}
      />
    </SafeAreaView>
  );
}

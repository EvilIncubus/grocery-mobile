import { router } from "expo-router";
import { Alert, Pressable, View } from "react-native";
import { errorText } from "@/api/client";
import { useAddToCart } from "@/api/hooks";
import { t, tr } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { formatMoney, dealDayLabel } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import type { Product } from "@/types";
import { Icon, ProductImage, Stars, Text } from "./ui";

/** Ask to sign in, or add one unit to the basket. */
export function useQuickAdd() {
  const { user } = useAuth();
  const add = useAddToCart();
  return (p: Product) => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "CUSTOMER") {
      Alert.alert(t("Staff accounts can't shop. Use a customer account."));
      return;
    }
    add.mutate(
      { productId: p.id, quantity: 1 },
      { onError: (e) => Alert.alert(errorText(e, t("Couldn't add to cart"))) },
    );
  };
}

export function ProductCard({ product, width, index }: { product: Product; width: number; index: number }) {
  const { colors } = useTheme();
  const quickAdd = useQuickAdd();
  const soldOut = product.availableQuantity <= 0 || product.status === "INACTIVE";
  const deal = product.deal;
  return (
    <Pressable
      onPress={() => router.push(`/product/${product.id}`)}
      style={({ pressed }) => ({ width, opacity: pressed ? 0.85 : 1, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 10, gap: 6 })}
    >
      <View>
        <ProductImage url={product.imageUrl} size={width - 20} index={index} />
        {deal && (
          <View style={{ position: "absolute", top: 8, left: 8, backgroundColor: colors.accent, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text kind="small" style={{ color: "#fff", fontWeight: "800" }}>
              −{deal.percent}%
            </Text>
          </View>
        )}
      </View>
      <Text kind="label" style={{ fontSize: 10, color: colors.dimmed }} lines={1}>
        {tr(product.productType.name)}
      </Text>
      <Text style={{ fontWeight: "700", fontSize: 15 }} lines={2}>
        {tr(product.name)}
      </Text>
      <Stars rating={product.rating} count={product.reviewCount} />
      {deal && (
        <Text kind="small" style={{ color: colors.accent }} lines={1}>
          {t("use by {0}", dealDayLabel(deal.until))}
        </Text>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
        <View>
          <Text kind="price" style={deal ? { color: colors.accent } : undefined}>
            {formatMoney(deal ? deal.price : product.price)}
          </Text>
          {deal && (
            <Text kind="small" style={{ color: colors.dimmed, textDecorationLine: "line-through" }}>
              {formatMoney(product.price)}
            </Text>
          )}
        </View>
        {soldOut ? (
          <Text kind="small" style={{ color: colors.dimmed }}>
            {t("Sold out")}
          </Text>
        ) : (
          <Pressable
            accessibilityLabel={t("Add {0} to basket", tr(product.name))}
            onPress={() => quickAdd(product)}
            hitSlop={8}
            style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" }}
          >
            <Icon name="plus" size={18} color="#fff" />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

import { router } from "expo-router";
import { Alert } from "react-native";
import { errorText } from "@/api/client";
import { useAddRecipe } from "@/api/hooks";
import { t, tr } from "@/i18n";
import { useAuth } from "@/lib/auth";
import type { BasketFill } from "@/types";

export function useRecipeToBasket() {
  const add = useAddRecipe();
  const { user } = useAuth();
  return {
    pending: add.isPending,
    add: (slug: string, title: string) => {
      if (!user) return router.push("/login");
      add.mutate(slug, {
        onSuccess: (r) => {
          const res = r as unknown as BasketFill;
          Alert.alert(t("{0} added to your basket", tr(title)), res.skipped.length ? t(" Left out: {0}.", res.skipped.map(tr).join(", ")).trim() : undefined);
        },
        onError: (e) => Alert.alert(errorText(e, t("Couldn't add the recipe"))),
      });
    },
  };
}


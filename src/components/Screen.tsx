import type { ReactNode } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/lib/theme";
import { Text } from "./ui";

/** A scrolling page; tabs pass a title because they have no header bar. */
export function Screen({ title, eyebrow, children, onRefresh, refreshing = false, tab }: { title?: string; eyebrow?: string; children: ReactNode; onRefresh?: () => void; refreshing?: boolean; tab?: boolean }) {
  const { colors } = useTheme();
  const body = (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 48 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} /> : undefined}
    >
      {(title || eyebrow) && (
        <View style={{ gap: 4, marginBottom: 4 }}>
          {eyebrow && <Text kind="label">{eyebrow}</Text>}
          {title && <Text kind="title">{title}</Text>}
        </View>
      )}
      {children}
    </ScrollView>
  );
  return tab ? (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: colors.bg }}>
      {body}
    </SafeAreaView>
  ) : (
    body
  );
}

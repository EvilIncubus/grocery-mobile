import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { SvgUri } from "react-native-svg";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text as RNText,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { assetUrl } from "@/api/client";
import { serif, useTheme } from "@/lib/theme";

const ICONS = {
  home: ["house", "home"],
  basket: ["basket", "shopping_basket"],
  orders: ["list.bullet.rectangle", "receipt_long"],
  account: ["person.crop.circle", "person"],
  recipes: ["fork.knife", "cooking"],
  heart: ["heart.fill", "favorite"],
  heartOutline: ["heart", "favorite"],
  search: ["magnifyingglass", "search"],
  plus: ["plus", "add"],
  minus: ["minus", "remove"],
  trash: ["trash", "delete"],
  clock: ["clock", "schedule"],
  truck: ["shippingbox", "local_shipping"],
  check: ["checkmark.circle.fill", "check_circle"],
  mail: ["envelope", "mail"],
  chevron: ["chevron.right", "chevron_right"],
  star: ["star.fill", "star"],
  close: ["xmark", "close"],
  moon: ["moon", "dark_mode"],
  globe: ["globe", "language"],
  logout: ["rectangle.portrait.and.arrow.right", "logout"],
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: string }) {
  const { colors } = useTheme();
  const [ios, android] = ICONS[name];
  return <SymbolView name={{ ios, android, web: android }} size={size} tintColor={color ?? colors.text} />;
}

type TextKind = "body" | "small" | "dimmed" | "title" | "heading" | "label" | "price";

export function Text({ kind = "body", style, children, lines }: { kind?: TextKind; style?: StyleProp<TextStyle>; children: ReactNode; lines?: number }) {
  const { colors } = useTheme();
  const base: Record<TextKind, TextStyle> = {
    body: { fontSize: 16, color: colors.text },
    small: { fontSize: 13, color: colors.text },
    dimmed: { fontSize: 14, color: colors.dimmed },
    title: { fontSize: 30, fontFamily: serif, fontWeight: "700", color: colors.text, letterSpacing: -0.5 },
    heading: { fontSize: 20, fontFamily: serif, fontWeight: "700", color: colors.text },
    label: { fontSize: 12, fontWeight: "700", letterSpacing: 1.2, textTransform: "uppercase", color: colors.accent },
    price: { fontSize: 18, fontFamily: serif, fontWeight: "700", color: colors.brand },
  };
  return (
    <RNText numberOfLines={lines} style={[base[kind], style]}>
      {children}
    </RNText>
  );
}

export function Button({
  title,
  onPress,
  kind = "primary",
  loading,
  disabled,
  icon,
  style,
  testID,
}: {
  title: string;
  onPress: () => void;
  kind?: "primary" | "accent" | "outline" | "danger";
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { colors } = useTheme();
  const bg = { primary: colors.brand, accent: colors.accent, outline: "transparent", danger: "transparent" }[kind];
  const fg = kind === "outline" ? colors.text : kind === "danger" ? colors.danger : "#fff";
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: kind === "outline" ? colors.border : kind === "danger" ? colors.danger : bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Icon name={icon} size={17} color={fg} /> : null}
      <RNText style={{ color: fg, fontWeight: "700", fontSize: 16 }}>{title}</RNText>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>{children}</View>;
}

export function Field(props: TextInputProps & { label: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Text kind="small" style={{ fontWeight: "600" }}>
        {props.label}
      </Text>
      <TextInput
        placeholderTextColor={colors.dimmed}
        {...props}
        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }, props.style]}
      />
    </View>
  );
}

/** Product art: the SVG drawings from the API on a soft tile. */
export function ProductImage({ url, size, index = 0 }: { url?: string | null; size: number; index?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.22, backgroundColor: colors.art[index % colors.art.length], overflow: "hidden" }}>
      {/* the catalog art is SVG, which expo-image does not draw on iOS; uploaded photos are not */}
      {url?.toLowerCase().endsWith(".svg") ? (
        <SvgUri uri={assetUrl(url) ?? null} width="100%" height="100%" />
      ) : (
        <Image source={assetUrl(url)} style={{ width: "100%", height: "100%" }} contentFit="contain" transition={150} />
      )}
    </View>
  );
}

export function Center({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 12 }}>{children}</View>;
}

export function Loading() {
  const { colors } = useTheme();
  return (
    <Center>
      <ActivityIndicator color={colors.brand} />
    </Center>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <Center>
      <Text kind="heading" style={{ textAlign: "center" }}>
        {title}
      </Text>
      {text && (
        <Text kind="dimmed" style={{ textAlign: "center" }}>
          {text}
        </Text>
      )}
      {action}
    </Center>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap: 10 }, style]}>{children}</View>;
}

export function Stars({ rating, count }: { rating?: number | null; count?: number }) {
  const { colors } = useTheme();
  if (!rating) return null;
  return (
    <Row style={{ gap: 4 }}>
      <Icon name="star" size={13} color={colors.accent} />
      <Text kind="small" style={{ color: colors.dimmed }}>
        {rating.toFixed(1)}
        {count ? ` (${count})` : ""}
      </Text>
    </Row>
  );
}

export const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  card: { borderRadius: 22, borderWidth: 1, padding: 16 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
});

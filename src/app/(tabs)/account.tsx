import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Button, Card, Icon, Row, Text, type IconName } from "@/components/ui";
import { t, useLang } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function Account() {
  const { user, logout } = useAuth();
  const { lang, setLang } = useLang();
  const { mode, setMode, colors } = useTheme();
  return (
    <Screen tab eyebrow={t("Your account")} title={user ? `${t("Hello")}, ${user.firstName}` : t("Account")}>
      {user ? (
        <Card style={{ gap: 4 }}>
          <Text style={{ fontWeight: "700" }}>
            {user.firstName} {user.lastName}
          </Text>
          <Text kind="dimmed">{user.email}</Text>
          {user.role !== "CUSTOMER" && <Text kind="small" style={{ color: colors.accent }}>{t("This app is for shopping. Staff tools are on the website.")}</Text>}
        </Card>
      ) : (
        <Card style={{ gap: 12 }}>
          <Text>{t("Save your addresses, reorder favourites and follow every order from basket to doorstep.")}</Text>
          <Button title={t("Log in")} onPress={() => router.push("/login")} />
          <Button title={t("Create account")} kind="outline" onPress={() => router.push("/register")} />
        </Card>
      )}

      {user && (
        <Card style={{ padding: 0 }}>
          <Item icon="heart" label={t("Favourites")} onPress={() => router.push("/favourites")} />
          <Item icon="mail" label={t("Emails")} onPress={() => router.push("/emails")} last />
        </Card>
      )}

      <Card style={{ gap: 12 }}>
        <Row>
          <Icon name="globe" />
          <Text style={{ fontWeight: "700" }}>{t("Language")}</Text>
        </Row>
        <Segmented value={lang} options={[["en", "English"], ["ru", "Русский"]]} onChange={(v) => setLang(v as "en" | "ru")} />
        <Row>
          <Icon name="moon" />
          <Text style={{ fontWeight: "700" }}>{t("Appearance")}</Text>
        </Row>
        <Segmented value={mode} options={[["system", t("System")], ["light", t("Light")], ["dark", t("Dark")]]} onChange={(v) => setMode(v as "system" | "light" | "dark")} />
      </Card>

      {user && <Button title={t("Log out")} kind="danger" icon="logout" onPress={logout} />}
      <Text kind="small" style={{ color: colors.dimmed, textAlign: "center" }}>
        {t("Groceries Story is a demo shop. No real payment was taken.")}
      </Text>
    </Screen>
  );
}

function Item({ icon, label, onPress, last }: { icon: IconName; label: string; onPress: () => void; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ padding: 16, borderBottomWidth: last ? 0 : 1, borderColor: colors.border }}>
      <Row>
        <Icon name={icon} color={colors.brand} />
        <Text style={{ flex: 1, fontWeight: "600" }}>{label}</Text>
        <Icon name="chevron" size={14} color={colors.dimmed} />
      </Row>
    </Pressable>
  );
}

function Segmented({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: "row", backgroundColor: colors.bg, borderRadius: 999, padding: 4, borderWidth: 1, borderColor: colors.border }}>
      {options.map(([v, label]) => (
        <Pressable key={v} onPress={() => onChange(v)} style={{ flex: 1, paddingVertical: 9, borderRadius: 999, backgroundColor: value === v ? colors.brand : "transparent", alignItems: "center" }}>
          <Text kind="small" style={{ fontWeight: "700", color: value === v ? "#fff" : colors.text }}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

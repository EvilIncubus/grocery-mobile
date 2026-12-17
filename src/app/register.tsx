import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { errorText } from "@/api/client";
import { Screen } from "@/components/Screen";
import { Button, Field } from "@/components/ui";
import { t } from "@/i18n";
import { useAuth } from "@/lib/auth";

export default function Register() {
  const { register } = useAuth();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  const ok = f.firstName && f.lastName && /\S+@\S+\.\S+/.test(f.email) && f.phone && f.password.length >= 8;
  const submit = async () => {
    setBusy(true);
    try {
      const user = await register({ ...f, email: f.email.trim() });
      if (!user) {
        router.replace({ pathname: "/verify", params: { email: f.email.trim() } });
        return;
      }
      if (router.canGoBack()) router.back();
      else router.replace("/");
    } catch (e) {
      Alert.alert(errorText(e, t("Registration failed. Please try again.")));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen eyebrow={t("Join the shop")} title={`${t("Create")} ${t("your account")}`}>
      <Field label={t("First name")} value={f.firstName} onChangeText={set("firstName")} autoComplete="given-name" />
      <Field label={t("Last name")} value={f.lastName} onChangeText={set("lastName")} autoComplete="family-name" />
      <Field label={t("Email")} value={f.email} onChangeText={set("email")} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label={t("Phone")} value={f.phone} onChangeText={set("phone")} keyboardType="phone-pad" autoComplete="tel" />
      <Field label={t("Password")} value={f.password} onChangeText={set("password")} secureTextEntry placeholder={t("At least 8 characters")} autoComplete="new-password" />
      <Button title={t("Create account")} onPress={submit} loading={busy} disabled={!ok} />
    </Screen>
  );
}

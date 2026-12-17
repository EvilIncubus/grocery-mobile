import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { errorText, needsConfirmation } from "@/api/client";
import { Screen } from "@/components/Screen";
import { Button, Field, Text } from "@/components/ui";
import { t } from "@/i18n";
import { useAuth } from "@/lib/auth";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await login(email.trim(), password);
      if (router.canGoBack()) router.back();
      else router.replace("/");
    } catch (e) {
      if (needsConfirmation(e)) {
        router.replace({ pathname: "/verify", params: { email: email.trim() } });
        return;
      }
      Alert.alert(errorText(e, t("Login failed. Please try again.")));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen eyebrow={t("Welcome back")} title={`${t("Log in to")} ${t("your basket")}`}>
      <Field label={t("Email")} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" testID="login-email" />
      <Field label={t("Password")} value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" textContentType="password" testID="login-password" />
      <Button title={t("Log in")} onPress={submit} loading={busy} disabled={!email || !password} testID="login-submit" />
      <Text kind="dimmed">{t("New here?")}</Text>
      <Button title={t("Create an account")} kind="outline" onPress={() => router.replace("/register")} />
    </Screen>
  );
}

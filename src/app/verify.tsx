import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, TextInput } from "react-native";
import { errorText } from "@/api/client";
import { Screen } from "@/components/Screen";
import { Button, Card, Text } from "@/components/ui";
import { t } from "@/i18n";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

const RESEND_AFTER = 60;

/** Step two of signing up: the 6-digit code from the email. Also opened by a login while unconfirmed. */
export default function Verify() {
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const { verify, resendCode } = useAuth();
  const { colors } = useTheme();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // a code has just been sent, by sign-up or by the login that opened this screen
  const [wait, setWait] = useState(RESEND_AFTER);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const submit = async (value: string) => {
    if (value.length !== 6 || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await verify(email, value);
      if (router.canGoBack()) router.back();
      else router.replace("/");
    } catch (e) {
      setError(errorText(e, t("Something went wrong. Please try again.")));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      await resendCode(email);
      setNotice(t("We sent a new code."));
      setWait(RESEND_AFTER);
    } catch (e) {
      setError(errorText(e, t("Something went wrong. Please try again.")));
    }
  };

  return (
    <Screen eyebrow={t("Almost there")} title={`${t("Check")} ${t("your inbox")}`}>
      <Text kind="dimmed">{t("We sent a 6-digit code to {0}. It is valid for 15 minutes.", email)}</Text>
      {error && (
        <Card style={{ borderColor: colors.danger }}>
          <Text style={{ color: colors.danger }}>{error}</Text>
        </Card>
      )}
      {notice && (
        <Card>
          <Text>{notice}</Text>
        </Card>
      )}
      <TextInput
        value={code}
        onChangeText={(v) => {
          const digits = v.replace(/\D/g, "").slice(0, 6);
          setCode(digits);
          // the sixth digit (typed, pasted or filled in from the email by the keyboard) sends it
          if (digits.length === 6) void submit(digits);
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        autoFocus
        maxLength={6}
        editable={!busy}
        placeholder="000000"
        placeholderTextColor={colors.border}
        accessibilityLabel={t("Confirmation code")}
        style={{
          fontSize: 34,
          fontWeight: "700",
          letterSpacing: 12,
          textAlign: "center",
          paddingVertical: 14,
          borderWidth: 1,
          borderRadius: 16,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          color: colors.text,
        }}
      />
      <Button title={t("Confirm")} onPress={() => submit(code)} loading={busy} disabled={code.length !== 6} />
      <Text kind="dimmed" style={{ textAlign: "center" }}>
        {t("No email? Check the Spam folder.")}
      </Text>
      {wait > 0 ? (
        <Text kind="dimmed" style={{ textAlign: "center" }}>
          {t("You can ask for a new code in {0} s.", wait)}
        </Text>
      ) : (
        <Pressable onPress={resend} accessibilityRole="button" style={{ alignSelf: "center", padding: 8 }}>
          <Text style={{ color: colors.brand, fontWeight: "700" }}>{t("Send a new code")}</Text>
        </Pressable>
      )}
    </Screen>
  );
}

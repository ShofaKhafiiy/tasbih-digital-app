/**
 * @file Layar autentikasi pengguna (Masuk / Daftar) dengan desain Untai.
 * @layer App / Screens
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button, Field, T } from "@/components/untai/UntaiControls";
import { Necklace } from "@/components/untai/UntaiOrnamentBeads";
import { UNTAI_PALETTES } from "@/constants";
import { useAuth } from "@/context/AuthContext";
import { UntaiTheme } from "@/context/UntaiThemeContext";
import type { AuthFormMode } from "@/types";
import { validateAuthInput } from "@/utils/authValidation";

/**
 * Layar masuk dan pendaftaran akun yang terhubung dengan `AuthContext`.
 *
 * @returns Elemen JSX layar autentikasi.
 */
export default function LoginScreen() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<AuthFormMode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChangeMode(nextMode: AuthFormMode) {
    setMode(nextMode);
    setErrorMessage(null);
    setInfoMessage(null);
  }

  async function handleSubmit() {
    if (isSubmitting) return;
    const validation = validateAuthInput({ mode, email, password, displayName });
    if (!validation.valid) {
      setInfoMessage(null);
      setErrorMessage(validation.error);
      return;
    }

    setErrorMessage(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === "signIn") {
        const result = await signIn({ email: validation.sanitizedEmail, password });
        if (result.error) setErrorMessage(result.error);
        return;
      }

      const result = await signUp({
        email: validation.sanitizedEmail,
        password,
        displayName: validation.sanitizedDisplayName,
      });
      if (result.error) {
        setErrorMessage(result.error);
        return;
      }
      setInfoMessage(
        "Pendaftaran berhasil. Jika verifikasi email aktif, periksa kotak masuk Anda lalu masuk.",
      );
    } catch (error) {
      console.error("[LoginScreen.handleSubmit]", error);
      setErrorMessage("Terjadi kesalahan saat memproses autentikasi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <UntaiTheme period="subuh">
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
            <View style={styles.necklaceWrap}>
              <Necklace />
            </View>
            <T size={30} weight="black">
              {mode === "signIn" ? "Assalamu'alaikum" : "Buat akun"}
            </T>
            <T muted>Masuk agar dzikir Anda tersimpan di semua perangkat.</T>
            {mode === "signUp" && (
              <Field
                label="Nama tampilan (opsional)"
                value={displayName}
                onChangeText={setDisplayName}
              />
            )}
            <Field
              label="Email"
              placeholder="nama@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
            />
            <Field
              label="Kata sandi"
              placeholder="Minimal 6 karakter"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
            {errorMessage && (
              <T color={UNTAI_PALETTES.subuh.danger} accessibilityRole="alert">
                {errorMessage}
              </T>
            )}
            {infoMessage && <T>{infoMessage}</T>}
            <Button
              label={mode === "signIn" ? "Masuk" : "Daftar"}
              loading={isSubmitting}
              onPress={() => void handleSubmit()}
            />
            <Button
              variant="text"
              disabled={isSubmitting}
              label={
                mode === "signIn"
                  ? "Belum punya akun? Daftar"
                  : "Sudah punya akun? Masuk"
              }
              onPress={() => handleChangeMode(mode === "signIn" ? "signUp" : "signIn")}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </UntaiTheme>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: UNTAI_PALETTES.subuh.bg },
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 14, flexGrow: 1 },
  necklaceWrap: { alignItems: "center" },
});

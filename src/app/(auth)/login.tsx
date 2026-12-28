/**
 * @file Layar autentikasi pengguna (Masuk / Daftar) dengan desain Untai.
 * @layer App / Screens
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Necklace } from "@/components/untai/beads";
import { Button, Field, T } from "@/components/untai/controls";
import { palettes, UntaiTheme } from "@/components/untai/theme";
import { useAuth } from "@/context/AuthContext";
import type { AuthFormMode } from "@/types";
import { validateAuthInput } from "@/utils/authValidation";

/** Layar masuk dan pendaftaran akun terhubung dengan `AuthContext`. */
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

    const validation = validateAuthInput({
      mode,
      email,
      password,
      displayName,
    });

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
        const result = await signIn({
          email: validation.sanitizedEmail,
          password,
        });
        if (result.error) {
          setErrorMessage(result.error);
        }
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
      <SafeAreaView style={{ flex: 1, backgroundColor: palettes.subuh.bg }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 24, gap: 14, flexGrow: 1 }}
          >
            <View style={{ alignItems: "center" }}>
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
              <T color={palettes.subuh.danger} accessibilityRole="alert">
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
              onPress={() =>
                handleChangeMode(mode === "signIn" ? "signUp" : "signIn")
              }
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </UntaiTheme>
  );
}

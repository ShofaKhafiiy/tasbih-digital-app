/**
 * @file Layar autentikasi pengguna untuk masuk (Sign In) dan daftar akun baru (Sign Up).
 * @layer App / Screens
 */

import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AuthFormCard from "@/components/auth/AuthFormCard";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { useAuth } from "@/context/AuthContext";
import { useAppStyles } from "@/styles";
import type { AuthFormMode } from "@/types";
import { validateAuthInput } from "@/utils/authValidation";

/** Layar masuk dan pendaftaran akun terhubung dengan `AuthContext`. */
export default function LoginScreen() {
  const { global, component } = useAppStyles();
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
    <SafeAreaView style={global.container} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={component.authScrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title={mode === "signIn" ? "Selamat datang kembali" : "Buat akun baru"}
            subtitle={
              mode === "signIn"
                ? "Masuk untuk menyimpan progres dzikir Anda"
                : "Buat akun baru untuk mulai menggunakan aplikasi"
            }
          />
          <AuthFormCard
            mode={mode}
            email={email}
            password={password}
            displayName={displayName}
            errorMessage={errorMessage}
            infoMessage={infoMessage}
            isSubmitting={isSubmitting}
            onChangeMode={handleChangeMode}
            onChangeEmail={setEmail}
            onChangePassword={setPassword}
            onChangeDisplayName={setDisplayName}
            onSubmit={() => {
              void handleSubmit();
            }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

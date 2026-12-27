/**
 * @file Komponen kartu formulir autentikasi presentasional untuk mode Sign In dan Sign Up.
 * @layer Components / Auth
 */

import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { AUTH_CONFIG } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import type { AuthFormMode } from "@/types";

/** Properti komponen `AuthFormCard`. */
export interface AuthFormCardProps {
  mode: AuthFormMode;
  email: string;
  password: string;
  displayName: string;
  errorMessage: string | null;
  infoMessage?: string | null;
  isSubmitting: boolean;
  onChangeMode: (mode: AuthFormMode) => void;
  onChangeEmail: (value: string) => void;
  onChangePassword: (value: string) => void;
  onChangeDisplayName: (value: string) => void;
  onSubmit: () => void;
}

const MODE_OPTIONS: { value: AuthFormMode; label: string }[] = [
  { value: "signIn", label: "Masuk" },
  { value: "signUp", label: "Daftar Akun" },
];

/** Kartu formulir login dan pendaftaran akun dengan validasi feedback serta loading state. */
export default function AuthFormCard({
  mode,
  email,
  password,
  displayName,
  errorMessage,
  infoMessage,
  isSubmitting,
  onChangeMode,
  onChangeEmail,
  onChangePassword,
  onChangeDisplayName,
  onSubmit,
}: AuthFormCardProps) {
  const { colors } = useTheme();
  const { global, component } = useAppStyles();
  const modeLabels: Record<AuthFormMode, string> = { signIn: "Masuk", signUp: "Daftar akun" };

  return (
    <View style={component.authCard}>
      <View style={component.segmented}>
        {MODE_OPTIONS.map((option) => {
          const active = mode === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChangeMode(option.value)}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[component.segment, active && component.segmentActive]}
            >
              <Text
                style={[
                  component.segmentLabel,
                  active && component.segmentLabelActive,
                ]}
              >
                {modeLabels[option.value]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === "signUp" ? (
        <View style={component.authFieldGroup}>
          <Text style={component.authLabel}>Nama Tampilan (Opsional)</Text>
          <TextInput
            value={displayName}
            onChangeText={onChangeDisplayName}
            placeholder="Contoh: Ahmad"
            placeholderTextColor={colors.muted}
            autoCapitalize="words"
            autoCorrect={false}
            editable={!isSubmitting}
            style={[
              component.authInput,
              isSubmitting && component.authInputDisabled,
            ]}
          />
        </View>
      ) : null}

      <View style={component.authFieldGroup}>
        <Text style={component.authLabel}>Email</Text>
        <TextInput
          value={email}
          onChangeText={onChangeEmail}
          placeholder="nama@email.com"
          placeholderTextColor={colors.muted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          editable={!isSubmitting}
          style={[
            component.authInput,
            isSubmitting && component.authInputDisabled,
          ]}
        />
      </View>

      <View style={component.authFieldGroup}>
        <Text style={component.authLabel}>Kata Sandi</Text>
        <TextInput
          value={password}
          onChangeText={onChangePassword}
          placeholder={`Minimal ${AUTH_CONFIG.MIN_PASSWORD_LENGTH} karakter`}
          placeholderTextColor={colors.muted}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType={mode === "signUp" ? "newPassword" : "password"}
          editable={!isSubmitting}
          style={[
            component.authInput,
            isSubmitting && component.authInputDisabled,
          ]}
        />
      </View>

      {errorMessage ? (
        <View style={component.authErrorBox} accessibilityRole="alert">
          <Text style={component.authErrorText}>{errorMessage}</Text>
        </View>
      ) : null}

      {infoMessage ? (
        <View style={component.authInfoBox}>
          <Text style={component.authInfoText}>{infoMessage}</Text>
        </View>
      ) : null}

      <Pressable
        onPress={onSubmit}
        disabled={isSubmitting}
        accessibilityRole="button"
        style={({ pressed }) => [
          global.primaryButton,
          pressed && !isSubmitting && global.primaryButtonPressed,
          isSubmitting && component.authSubmitDisabled,
        ]}
      >
        {isSubmitting ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={global.primaryButtonText}>
            {mode === "signIn" ? "Masuk Sekarang" : "Buat Akun"}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

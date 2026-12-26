/**
 * @file Tombol bersama dengan varian primary, secondary, text, dan danger serta state tekan, nonaktif, dan loading.
 * @layer Components / UI
 */

import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";
import Animated from "react-native-reanimated";

import { useTheme } from "@/context/ThemeContext";
import { usePressScale } from "@/hooks/usePressScale";
import { useAppStyles } from "@/styles";

/** Varian visual tombol. */
export type ButtonVariant = "primary" | "secondary" | "text" | "danger";

/** Properti komponen Button. */
export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  accessibilityLabel?: string;
}

/** Tombol sentuh dengan skala 0.97 saat ditekan dan opacity 0.45 saat nonaktif. */
export default function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  icon,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();
  const { animatedStyle, onPressIn, onPressOut } = usePressScale();
  const inactive = disabled || loading;

  const variantStyles = {
    base: component.button,
    pressed:
      variant === "primary"
        ? component.buttonPrimaryPressed
        : variant === "secondary"
          ? component.buttonSecondaryPressed
          : undefined,
    color:
      variant === "primary"
        ? component.buttonPrimary
        : variant === "secondary"
          ? component.buttonSecondary
          : variant === "danger"
            ? component.buttonDanger
            : component.buttonText,
    label:
      variant === "secondary"
        ? component.buttonSecondaryLabel
        : variant === "text"
          ? component.buttonTextLabel
          : component.buttonLabel,
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={inactive}
        style={({ pressed }) => [
          variantStyles.base,
          variantStyles.color,
          pressed && !inactive && variantStyles.pressed,
          inactive && component.buttonDisabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: inactive, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={variant === "secondary" || variant === "text" ? colors.primary : colors.onPrimary}
          />
        ) : (
          <>
            {icon}
            <Text
              style={variantStyles.label}
              numberOfLines={2}
              maxFontSizeMultiplier={1.3}
            >
              {label}
            </Text>
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

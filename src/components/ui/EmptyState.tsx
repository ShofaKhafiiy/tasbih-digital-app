/**
 * @file Tampilan keadaan kosong dengan ikon, judul, kalimat penjelas, dan aksi opsional.
 * @layer Components / UI
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";
import Button from "./Button";

/** Properti komponen EmptyState. */
export interface EmptyStateProps {
  icon: ComponentProps<typeof Ionicons>["name"];
  title: string;
  sentence: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Keadaan kosong yang memberikan penjelasan dan langkah berikutnya. */
export default function EmptyState({
  icon,
  title,
  sentence,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  return (
    <View style={component.emptyState}>
      <Ionicons name={icon} size={32} color={colors.muted} />
      <Text style={component.emptyTitle} maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
      <Text style={component.emptySentence} maxFontSizeMultiplier={1.3}>
        {sentence}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

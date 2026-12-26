/**
 * @file Header halaman bersama dengan judul rata kiri, subtitel opsional, tombol kembali, dan aksi kanan.
 * @layer Components / UI
 */

import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { useAppStyles } from "@/styles";

/** Properti komponen ScreenHeader. */
export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}

/** Header seragam tanpa logo, sejajar kiri, dengan area sentuh kembali minimal 48×48. */
export default function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
}: ScreenHeaderProps) {
  const { component } = useAppStyles();

  return (
    <View style={component.screenHeader}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          style={component.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          hitSlop={8}
        >
          <Ionicons name="arrow-back-outline" size={24} color={component.screenHeaderTitle.color} />
        </Pressable>
      ) : null}
      <View style={component.screenHeaderText}>
        <Text style={component.screenHeaderTitle} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={component.screenHeaderSubtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

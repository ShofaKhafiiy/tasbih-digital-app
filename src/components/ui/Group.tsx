/**
 * @file Grup permukaan dengan 1px hairline serta baris standar minimal 56dp dan pemisah opsional.
 * @layer Components / UI
 */

import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { useAppStyles } from "@/styles";

/** Properti wadah Group. */
export interface GroupProps {
  children: ReactNode;
}

/** Permukaan grup (surface + hairline) untuk daftar pengaturan dan konten. */
export function Group({ children }: GroupProps) {
  const { component } = useAppStyles();
  return <View style={component.group}>{children}</View>;
}

/** Properti baris Row. */
export interface RowProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  divider?: boolean;
  accessibilityLabel?: string;
}

/** Baris tunggal minimal 56dp, opsional dapat ditekan, dan garis pemisah di bawahnya. */
export function Row({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  divider = false,
  accessibilityLabel,
}: RowProps) {
  const { component } = useAppStyles();

  const content = (
    <>
      {leading}
      <View style={component.rowContent}>
        <Text style={component.rowTitle} numberOfLines={2} maxFontSizeMultiplier={1.3}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={component.rowSubtitle} numberOfLines={2} maxFontSizeMultiplier={1.3}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
    </>
  );

  return (
    <>
      {onPress ? (
        <Pressable
          onPress={onPress}
          style={component.row}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? title}
        >
          {content}
        </Pressable>
      ) : (
        <View style={component.row}>{content}</View>
      )}
      {divider ? <View style={component.rowDivider} /> : null}
    </>
  );
}

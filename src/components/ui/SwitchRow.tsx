/**
 * @file Baris sakelar yang seluruh area sentuhnya dapat memicu perubahan nilai.
 * @layer Components / UI
 */

import { Pressable, Switch, Text, View } from "react-native";

import { useTheme } from "@/context/ThemeContext";
import { useAppStyles } from "@/styles";

/** Properti komponen SwitchRow. */
export interface SwitchRowProps {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

/** Sakelar satu baris dengan track borderStrong/primary dan thumb surface/onPrimary. */
export default function SwitchRow({
  title,
  subtitle,
  value,
  onValueChange,
  disabled = false,
}: SwitchRowProps) {
  const { colors } = useTheme();
  const { component } = useAppStyles();

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      style={[component.switchRow, disabled && component.buttonDisabled]}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityState={{ checked: value, disabled }}
    >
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
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        pointerEvents="none"
        trackColor={{ false: colors.borderStrong, true: colors.primary }}
        thumbColor={value ? colors.onPrimary : colors.surface}
        ios_backgroundColor={colors.borderStrong}
      />
    </Pressable>
  );
}

/**
 * @file Kontrol segmen horizontal untuk memilih satu dari beberapa opsi.
 * @layer Components / UI
 */

import { Pressable, Text, View } from "react-native";

import { useAppStyles } from "@/styles";

/** Satu opsi pada SegmentedControl. */
export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

/** Properti komponen SegmentedControl. */
export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

/** Pilihan segmen dengan area sentuh minimal 48dp dan state aktif jelas. */
export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { component } = useAppStyles();

  return (
    <View
      style={component.segmented}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[component.segment, active && component.segmentActive]}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: active }}
          >
            <Text
              style={[component.segmentLabel, active && component.segmentLabelActive]}
              maxFontSizeMultiplier={1.3}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

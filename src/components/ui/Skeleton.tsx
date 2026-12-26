/**
 * @file Placeholder statis berwarna surfaceMuted untuk kondisi memuat data.
 * @layer Components / UI
 */

import { View } from "react-native";

import { useAppStyles } from "@/styles";

/** Properti komponen Skeleton. */
export interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
}

/** Balok placeholder statis tanpa animasi. */
export default function Skeleton({ width = "100%", height = 16, radius }: SkeletonProps) {
  const { component } = useAppStyles();
  return (
    <View
      style={[component.skeleton, { width, height }, radius !== undefined && { borderRadius: radius }]}
      accessibilityRole="none"
    />
  );
}

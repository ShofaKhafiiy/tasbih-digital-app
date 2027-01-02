/**
 * @file Komponen logo merek bulat Tasbih Digital.
 * @layer Components / Brand
 */

import { Image } from "expo-image";
import type { ImageStyle, StyleProp } from "react-native";

const logo = require("../../../assets/images/logo-tasbih.png");

interface BrandMarkProps {
  size?: number;
  style?: StyleProp<ImageStyle>;
}

/**
 * Menampilkan logo aplikasi berbentuk lingkaran dengan ukuran fleksibel.
 *
 * @param props - Ukuran diameter opsional dan style tambahan untuk komponen gambar.
 * @returns Elemen JSX logo Tasbih Digital.
 */
export default function BrandMark({ size = 40, style }: BrandMarkProps) {
  return (
    <Image
      source={logo}
      style={[{ width: size, height: size, borderRadius: size / 2 }, style]}
      contentFit="cover"
      transition={150}
      accessibilityLabel="Logo Tasbih Digital"
    />
  );
}

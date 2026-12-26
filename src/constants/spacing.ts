/**
 * @file Konstanta jarak, radius sudut, ukuran komponen, dan padding layar.
 * @layer Constants
 */

/** Skala spasi konsisten berbasis 4dp untuk kode baru. */
export const spacing = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 20,
  xxxl: 24,
  huge: 32,
  giant: 48,
} as const;

/** Token kelengkungan sudut komponen. */
export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 24,
  full: 9999,
} as const;

/** Dimensi standar komponen interaktif dan area sentuh minimum. */
export const componentSizes = {
  headerLogo: 40,
  headerLogoCompact: 28,
  navCardHeight: 56,
  primaryButtonHeight: 52,
  targetInputHeight: 48,
  tabBarHeight: 64,
  tabBarSpace: 108,
  minTouch: 48,
  rowHeight: 56,
} as const;

/** Padding standar pembungkus halaman. */
export const screenPadding = {
  horizontal: 16,
  top: 8,
  bottom: 24,
} as const;

/** Lebar konten maksimum pada layar lebar dan web. */
export const maxContentWidth = 480;

/** Objek style untuk mengisi penuh container induk secara absolut. */
export const absoluteFill = {
  position: "absolute" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

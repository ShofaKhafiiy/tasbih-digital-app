/**
 * @file Kontrak tipe tema desain Untai, tab utama, dan animasi rantai manik.
 * @layer Types
 */

/** Nama lima periode waktu salat yang menentukan palet tema Untai. */
export type Period = "subuh" | "zuhur" | "asar" | "magrib" | "isya";

/** Definisi palet warna lengkap untuk satu periode waktu salat Untai. */
export interface Palette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  onAccent: string;
  danger: string;
  night: boolean;
}

/** Kunci tiga tab navigasi utama pada tab bar Untai. */
export type TabKey = "tasbih" | "salat" | "riwayat";

/** Titik 2D pada koordinat viewBox untaian Untai (360×540). */
export type BeadPoint2D = readonly [number, number];

/** Deskripsi satu segmen kurva Bezier kuadratik antar dua slot manik berurutan. */
export interface BeadSlotSegment {
  p0: BeadPoint2D;
  c: BeadPoint2D;
  p1: BeadPoint2D;
  scale0: number;
  scale1: number;
  opacity0: number;
  opacity1: number;
}

/** Instruksi transisi slide satu-kali dari gesture atau perubahan hitungan eksternal. */
export interface BeadSlideTrigger {
  seq: number;
  from: number;
  to: number;
  duration: number;
  resetOnEnd: boolean;
}

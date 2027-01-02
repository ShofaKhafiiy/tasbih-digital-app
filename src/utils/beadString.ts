/**
 * @file Perhitungan murni posisi kurva Bezier dan easing untaian manik tasbih Untai.
 * @layer Utils
 */

import type { BeadPoint2D, BeadSlotSegment } from "@/types";

/** Jumlah manik dalam satu putaran tasbih standar. */
export const BEAD_COUNT = 33;

/** 13 titik slot berurutan: 1 masuk atas, 5 atas, 1 tengah (HAND), 5 bawah, 1 keluar bawah. */
export const BEAD_CHAIN_SLOTS: readonly BeadPoint2D[] = [
  [368, -8],
  [364, 30],
  [360, 66],
  [353, 101],
  [339, 136],
  [322, 170],
  [214, 292],
  [95, 386],
  [66, 413],
  [39, 441],
  [14, 470],
  [-3, 500],
  [-20, 534],
];

/**
 * Easing keluar kubik untuk transisi untaian manik.
 *
 * @param t - Progres normalisasi pada rentang `[0, 1]`.
 * @returns Nilai progres hasil easing kubik.
 */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Menghasilkan 12 segmen kurva Bezier kontinu untuk animasi geser manik tanpa teleportasi.
 *
 * @returns Array berisi 12 segmen `BeadSlotSegment`.
 */
export function getBeadSlotSegments(): BeadSlotSegment[] {
  const segments: BeadSlotSegment[] = [];
  for (let i = 0; i < BEAD_CHAIN_SLOTS.length - 1; i += 1) {
    const p0 = BEAD_CHAIN_SLOTS[i];
    const p1 = BEAD_CHAIN_SLOTS[i + 1];
    const c: BeadPoint2D =
      i === 5
        ? [268, 240]
        : i === 6
          ? [155, 342]
          : [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];

    segments.push({
      p0,
      c,
      p1,
      scale0: i === 6 ? 1.15 : 1,
      scale1: i === 5 ? 1.15 : 1,
      opacity0: i === 0 ? 0 : 1,
      opacity1: i === BEAD_CHAIN_SLOTS.length - 2 ? 0 : 1,
    });
  }
  return segments;
}

/**
 * Mengambil posisi, skala, dan opasitas pada segmen Bezier kuadratik di parameter `t`.
 *
 * @param seg - Segmen kurva Bezier sumber.
 * @param t - Parameter interpolasi di sepanjang segmen.
 * @returns Koordinat `(x, y)`, `scale`, dan `opacity` terinterpolasi.
 */
export function sampleQuadraticPoint(
  seg: BeadSlotSegment,
  t: number,
): { x: number; y: number; scale: number; opacity: number } {
  const inv = 1 - t;
  const x = inv * inv * seg.p0[0] + 2 * inv * t * seg.c[0] + t * t * seg.p1[0];
  const y = inv * inv * seg.p0[1] + 2 * inv * t * seg.c[1] + t * t * seg.p1[1];
  const u = Math.max(0, Math.min(1, t));
  const scale = seg.scale0 + (seg.scale1 - seg.scale0) * u;
  const opacity = seg.opacity0 + (seg.opacity1 - seg.opacity0) * u;
  return { x, y, scale, opacity };
}

/**
 * @file Perhitungan murni posisi, status nyala, dan ukuran untaian 33 manik tasbih.
 * @layer Utils
 */

/** Jumlah manik dalam satu putaran tasbih. */
export const BEAD_COUNT = 33;

/** Sudut antar manik dalam derajat (searah jarum jam). */
export const BEAD_STEP_DEG = 360 / BEAD_COUNT;

/** Sudut antar manik dalam radian. */
export const BEAD_STEP_RAD = (Math.PI * 2) / BEAD_COUNT;

/** Menghitung jumlah manik menyala sesuai urutan ketukan searah jarum jam. */
export function getLitBeadCount(count: number): number {
  if (count <= 0) return 0;
  return ((count - 1) % BEAD_COUNT) + 1;
}

/** Menghitung rasio progres terhadap target (0 sampai 1). */
export function getBeadProgress(count: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(1, Math.max(0, count / target));
}

/** Jari-jari cincin dalam piksel relatif terhadap ukuran area manik. */
export function getRingRadius(size: number): number {
  return size * 0.37;
}

/** Jari-jari tiap manik dalam piksel relatif terhadap ukuran area manik. */
export function getBeadRadius(size: number): number {
  return Math.max(3.2, size * 0.021);
}

/**
 * Jari-jari cincin 3D dalam unit dunia kamera perspektif.
 * Proporsinya sama dengan `0.37 * size` pada versi 2D.
 */
export function getThreeRingRadius(cameraZ: number, fovDeg: number): number {
  return 0.74 * cameraZ * Math.tan(((fovDeg * Math.PI) / 180) / 2);
}

/** Jari-jari manik 3D dalam unit dunia agar proporsinya sama dengan versi 2D. */
export function getThreeBeadRadius(
  cameraZ: number,
  fovDeg: number,
  size: number,
): number {
  const halfHeight = cameraZ * Math.tan(((fovDeg * Math.PI) / 180) / 2);
  return (getBeadRadius(size) / (size / 2)) * halfHeight;
}

/** Easing keluar kubik untuk transisi untaian manik. */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

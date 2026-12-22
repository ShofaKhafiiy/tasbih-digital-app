/**
 * @file Fungsi utilitas murni untuk perhitungan arah kompas dan sudut Kiblat.
 * @layer Utils
 */

import { QIBLA_CONFIG } from "@/constants/config";

const FULL_CIRCLE_DEG = 360;
const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Mengonversi sudut dari derajat ke radian.
 *
 * @param deg - Sudut dalam satuan derajat.
 * @returns Sudut dalam satuan radian.
 */
function toRadians(deg: number): number {
  return deg * DEG_TO_RAD;
}

/**
 * Mengonversi sudut dari radian ke derajat.
 *
 * @param rad - Sudut dalam satuan radian.
 * @returns Sudut dalam satuan derajat.
 */
function toDegrees(rad: number): number {
  return rad * RAD_TO_DEG;
}

/**
 * Menormalkan sembarang sudut derajat agar selalu berada pada rentang `[0, 360)`.
 *
 * @param deg - Sudut masukan dalam satuan derajat.
 * @returns Sudut ternormalisasi dalam rentang `[0, 360)`.
 */
export function normalizeAngle(deg: number): number {
  if (!Number.isFinite(deg)) {
    return 0;
  }

  return ((deg % FULL_CIRCLE_DEG) + FULL_CIRCLE_DEG) % FULL_CIRCLE_DEG;
}

/**
 * Menghitung great-circle bearing (azimuth awal) dari koordinat perangkat menuju Ka'bah.
 *
 * @param latitude - Garis lintang posisi perangkat dalam derajat desimal.
 * @param longitude - Garis bujur posisi perangkat dalam derajat desimal.
 * @returns Sudut arah Kiblat dalam rentang `[0, 360)` derajat dari utara sejati.
 */
export function calculateQiblaBearing(
  latitude: number,
  longitude: number,
): number {
  const userLatRad = toRadians(latitude);
  const userLngRad = toRadians(longitude);
  const kaabaLatRad = toRadians(QIBLA_CONFIG.KAABA_LAT);
  const kaabaLngRad = toRadians(QIBLA_CONFIG.KAABA_LNG);

  const deltaLng = kaabaLngRad - userLngRad;

  const y = Math.sin(deltaLng) * Math.cos(kaabaLatRad);
  const x =
    Math.cos(userLatRad) * Math.sin(kaabaLatRad) -
    Math.sin(userLatRad) * Math.cos(kaabaLatRad) * Math.cos(deltaLng);

  const bearingDeg = toDegrees(Math.atan2(y, x));
  return normalizeAngle(bearingDeg);
}

/**
 * Mengonversi pembacaan komponen horizontal `(x, y)` magnetometer menjadi sudut arah kompas.
 *
 * @param x - Nilai medan magnet pada sumbu X perangkat.
 * @param y - Nilai medan magnet pada sumbu Y perangkat.
 * @returns Sudut arah hadap kompas dalam rentang `[0, 360)` derajat.
 */
export function calculateCompassHeading(x: number, y: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(y) || (x === 0 && y === 0)) {
    return 0;
  }

  const angleDeg = toDegrees(Math.atan2(y, x)) - 90;
  return normalizeAngle(angleDeg);
}

/**
 * Memeriksa apakah arah kompas perangkat sudah sejajar dengan arah Kiblat dalam batas toleransi.
 *
 * @param headingDeg - Sudut arah kompas perangkat saat ini dalam derajat.
 * @param bearingDeg - Sudut bearing arah Kiblat tujuan dalam derajat.
 * @param thresholdDeg - Batas toleransi selisih sudut dalam derajat.
 * @returns `true` jika selisih sudut terpendek berada dalam toleransi, selain itu `false`.
 */
export function isFacingQibla(
  headingDeg: number,
  bearingDeg: number,
  thresholdDeg: number = QIBLA_CONFIG.ALIGNED_THRESHOLD_DEG,
): boolean {
  const normalizedHeading = normalizeAngle(headingDeg);
  const normalizedBearing = normalizeAngle(bearingDeg);

  const rawDiff = Math.abs(normalizedHeading - normalizedBearing);
  const shortestDiff = Math.min(rawDiff, FULL_CIRCLE_DEG - rawDiff);

  return shortestDiff <= Math.max(0, thresholdDeg);
}
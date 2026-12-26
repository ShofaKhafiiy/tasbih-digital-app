/**
 * @file Layanan akses izin dan koordinat GPS perangkat menggunakan expo-location.
 * @layer Services
 */

import * as Location from "expo-location";

import type { DeviceLocationData, LocationPermissionState } from "@/types";

/**
 * Memetakan status izin bawaan expo-location ke kontrak domain `LocationPermissionState`.
 *
 * @param status - Status izin dari respons API `expo-location`.
 * @returns Status izin terstandarisasi (`"granted" | "denied" | "undetermined"`).
 */
function mapPermissionStatus(
  status: Location.PermissionStatus,
): LocationPermissionState {
  if (status === Location.PermissionStatus.GRANTED) {
    return "granted";
  }

  if (status === Location.PermissionStatus.DENIED) {
    return "denied";
  }

  return "undetermined";
}

/**
 * Memeriksa dan meminta izin akses lokasi foreground kepada pengguna.
 *
 * @returns Status izin lokasi (`"granted"`, `"denied"`, atau `"undetermined"`).
 */
export async function requestForegroundLocationPermission(): Promise<LocationPermissionState> {
  try {
    const existing = await Location.getForegroundPermissionsAsync();
    if (existing.status === Location.PermissionStatus.GRANTED) {
      return "granted";
    }

    const requested = await Location.requestForegroundPermissionsAsync();
    return mapPermissionStatus(requested.status);
  } catch (error) {
    console.warn("[locationService.requestForegroundLocationPermission]", error);
    return "denied";
  }
}

/**
 * Mengambil posisi GPS perangkat saat ini dengan akurasi seimbang.
 * Mengembalikan `null` bila koordinat tidak valid atau pembacaan sensor gagal.
 *
 * @returns Data koordinat perangkat (`DeviceLocationData`), atau `null` jika gagal.
 */
export async function getCurrentDeviceLocation(): Promise<DeviceLocationData | null> {
  try {
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const { latitude, longitude, accuracy } = position.coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      console.warn(
        "[locationService.getCurrentDeviceLocation] Koordinat GPS tidak valid.",
      );
      return null;
    }

    return {
      latitude,
      longitude,
      accuracy: typeof accuracy === "number" && Number.isFinite(accuracy) ? accuracy : null,
      timestamp: position.timestamp ?? Date.now(),
    };
  } catch (error) {
    console.error("[locationService.getCurrentDeviceLocation]", error);
    return null;
  }
}

/**
 * Mengambil koordinat GPS perangkat secara senyap hanya jika izin lokasi sudah diberikan.
 * Tidak memunculkan dialog permintaan izin OS secara otomatis.
 *
 * @returns Data koordinat perangkat (`DeviceLocationData`), atau `null` jika belum diizinkan/gagal.
 */
export async function getCurrentDeviceLocationIfPermitted(): Promise<DeviceLocationData | null> {
  try {
    const existing = await Location.getForegroundPermissionsAsync();
    if (existing.status !== Location.PermissionStatus.GRANTED) {
      return null;
    }

    const lastKnown = await Location.getLastKnownPositionAsync();
    if (lastKnown) {
      const { latitude, longitude, accuracy } = lastKnown.coords;
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        return {
          latitude,
          longitude,
          accuracy: typeof accuracy === "number" && Number.isFinite(accuracy) ? accuracy : null,
          timestamp: lastKnown.timestamp ?? Date.now(),
        };
      }
    }

    return await getCurrentDeviceLocation();
  } catch (error) {
    console.warn("[locationService.getCurrentDeviceLocationIfPermitted]", error);
    return null;
  }
}

/**
 * Melakukan reverse geocoding koordinat GPS menjadi nama kota/wilayah yang ringkas.
 *
 * @param latitude - Garis lintang perangkat.
 * @param longitude - Garis bujur perangkat.
 * @returns Nama kota/kabupaten/wilayah, atau `null` jika tidak tersedia.
 */
export async function reverseGeocodeCity(
  latitude: number,
  longitude: number,
): Promise<string | null> {
  try {
    const places = await Location.reverseGeocodeAsync({ latitude, longitude });
    const place = places[0];
    if (!place) return null;

    const candidates = [place.city, place.subregion, place.region];
    for (const candidate of candidates) {
      if (typeof candidate === "string" && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }
    return null;
  } catch (error) {
    console.warn("[locationService.reverseGeocodeCity]", error);
    return null;
  }
}
/**
 * @file Service untuk mengambil jadwal salat harian dari API Aladhan dengan timeout & adaptasi GPS.
 * @layer Services
 */

import { PRAYER_CONFIG } from "@/constants/config";
import type {
  PrayerCoordinates,
  PrayerName,
  PrayerSchedule,
  PrayerScheduleResult,
} from "@/types/prayer";
import {
  getCurrentDeviceLocationIfPermitted,
  reverseGeocodeCity,
} from "./locationService";

export type { PrayerName, PrayerSchedule };

type AladhanResponse = {
  code: number;
  status: string;
  data?: {
    timings?: Record<string, string>;
  };
};

const PRAYERS: { name: PrayerName; label: string }[] = [
  { name: "Fajr", label: "Subuh" },
  { name: "Dhuhr", label: "Zuhur" },
  { name: "Asr", label: "Asar" },
  { name: "Maghrib", label: "Magrib" },
  { name: "Isha", label: "Isya" },
];

/**
 * Menjalankan `fetch` dengan batas waktu eksplisit berbasis `new Promise((resolve, reject) => ...)`.
 *
 * @param url - URL endpoint tujuan.
 * @param timeoutMs - Batas waktu tunggu dalam milidetik.
 * @returns Objek `Response` jika selesai sebelum timeout.
 * @throws Error bila permintaan melebihi batas waktu atau gagal secara jaringan.
 */
export function fetchWithTimeout(
  url: string,
  timeoutMs: number = PRAYER_CONFIG.REQUEST_TIMEOUT_MS,
): Promise<Response> {
  return new Promise<Response>((resolve, reject) => {
    const controller = new AbortController();
    const timerId = setTimeout(() => {
      controller.abort();
      reject(new Error(`Permintaan jaringan melebihi batas waktu (${timeoutMs} ms)`));
    }, timeoutMs);

    fetch(url, { signal: controller.signal })
      .then((response) => {
        clearTimeout(timerId);
        resolve(response);
      })
      .catch((error: unknown) => {
        clearTimeout(timerId);
        reject(error instanceof Error ? error : new Error("Gagal terhubung ke server jadwal salat"));
      });
  });
}

function buildScheduleUrl(coords?: PrayerCoordinates): string {
  const method = String(PRAYER_CONFIG.CALCULATION_METHOD);
  if (coords && Number.isFinite(coords.latitude) && Number.isFinite(coords.longitude)) {
    const params = new URLSearchParams({
      latitude: String(coords.latitude),
      longitude: String(coords.longitude),
      method,
    });
    return `${PRAYER_CONFIG.COORDS_API_URL}?${params.toString()}`;
  }

  const params = new URLSearchParams({
    city: PRAYER_CONFIG.DEFAULT_CITY,
    country: PRAYER_CONFIG.DEFAULT_COUNTRY,
    method,
  });
  return `${PRAYER_CONFIG.API_URL}?${params.toString()}`;
}

/**
 * Mengambil daftar waktu salat wajib dari API Aladhan (metode Kemenag RI).
 * Jika koordinat GPS diberikan, jadwal dihitung berdasarkan koordinat tersebut; jika tidak, memakai kota default.
 *
 * @param coords - Koordinat geografis opsional dari GPS perangkat.
 * @returns Array jadwal salat 5 waktu yang sudah dinormalisasi ke format `"HH:MM"`.
 * @throws Error apabila jaringan gagal, status HTTP tidak OK, atau data waktu tidak lengkap.
 */
export async function getPrayerSchedule(
  coords?: PrayerCoordinates,
): Promise<PrayerSchedule[]> {
  try {
    const response = await fetchWithTimeout(buildScheduleUrl(coords));

    if (!response.ok) {
      throw new Error(`Gagal mengambil jadwal salat (HTTP ${response.status})`);
    }

    const result: AladhanResponse = await response.json();
    const timings = result.data?.timings;

    if (result.code !== 200 || !timings) {
      throw new Error("Data jadwal salat tidak tersedia");
    }

    return PRAYERS.map((prayer) => {
      const rawTime = timings[prayer.name];
      if (typeof rawTime !== "string" || !rawTime.trim()) {
        throw new Error(`Waktu salat untuk ${prayer.name} tidak ditemukan`);
      }

      return {
        name: prayer.name,
        label: prayer.label,
        time: rawTime.split(" ")[0],
      };
    });
  } catch (error) {
    console.error("[prayerService.getPrayerSchedule]", error);
    throw error;
  }
}

/**
 * Mengambil jadwal salat secara adaptif: memprioritaskan koordinat GPS jika izin lokasi sudah diberikan,
 * lalu fallback otomatis ke kota default (`Malang`) bila izin belum aktif atau GPS gagal.
 *
 * @returns Jadwal salat beserta sumber penentuan lokasi (`"gps"` atau `"default-city"`) dan label lokasinya.
 */
export async function getAdaptivePrayerSchedule(): Promise<PrayerScheduleResult> {
  const location = await getCurrentDeviceLocationIfPermitted();

  if (location !== null) {
    try {
      const [schedules, city] = await Promise.all([
        getPrayerSchedule({ latitude: location.latitude, longitude: location.longitude }),
        reverseGeocodeCity(location.latitude, location.longitude),
      ]);

      return {
        schedules,
        source: "gps",
        locationLabel: city ? `${city} (GPS)` : "Lokasi Anda (GPS)",
      };
    } catch (error) {
      console.warn("[prayerService.getAdaptivePrayerSchedule]", error);
    }
  }

  const schedules = await getPrayerSchedule();
  return {
    schedules,
    source: "default-city",
    locationLabel: PRAYER_CONFIG.DEFAULT_CITY,
  };
}

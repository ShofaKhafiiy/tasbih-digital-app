/**
 * @file Utilitas murni untuk memvalidasi payload notifikasi dan menentukan rute deep linking.
 * @layer Utils
 */

import { NOTIFICATION_CONFIG } from "@/constants/config";
import type { LocalReminderMode, NotificationPayloadData } from "@/types";

export {
  buildDailyDhikrSlotContent,
  buildFlexibleReminderContent,
  formatReminderClock,
  formatReminderDays,
  stepReminderTime,
} from "./reminderFormatting";

const ALLOWED_STATIC_ROUTES: ReadonlySet<string> = new Set([
  "/(tabs)",
  "/(tabs)/salat",
  "/salat",
  "/(tabs)/qibla",
  "/(tabs)/history",
  "/(tabs)/settings",
  "/qibla",
  "/pustaka",
  "/pustaka/form",
  "/notifications",
  "/counting",
  "/recap",
]);

const DHIKR_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const DHIKR_ROUTE_PATTERN = /^\/dzikir\/[a-zA-Z0-9_-]+$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readOptionalString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Mem-parsing muatan mentah (raw data) notifikasi menjadi `NotificationPayloadData` yang aman.
 *
 * @param rawData - Data payload mentah dari `expo-notifications`.
 * @returns Objek payload yang sudah tervalidasi tanpa tipe `any`.
 */
export function parseNotificationPayload(rawData: unknown): NotificationPayloadData {
  if (!isPlainRecord(rawData)) return {};

  const screen = readOptionalString(rawData.screen);
  const dhikrId = readOptionalString(rawData.dhikrId);
  const source = readOptionalString(rawData.source);

  const extra: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(rawData)) {
    if (key !== "screen" && key !== "dhikrId" && key !== "source") {
      extra[key] = value;
    }
  }

  return {
    screen,
    dhikrId,
    source,
    ...(Object.keys(extra).length > 0 ? { extra } : {}),
  };
}

/**
 * Mencocokkan payload notifikasi terhadap whitelist rute valid aplikasi.
 *
 * @param payload - Muatan notifikasi hasil `parseNotificationPayload`.
 * @returns Path rute Expo Router yang aman untuk dinavigasikan (fallback `"/(tabs)"`).
 */
export function resolveNotificationRoute(payload: NotificationPayloadData): string {
  const screen = readOptionalString(payload.screen);
  if (screen !== undefined && (ALLOWED_STATIC_ROUTES.has(screen) || DHIKR_ROUTE_PATTERN.test(screen))) {
    return screen;
  }

  const dhikrId = readOptionalString(payload.dhikrId);
  if (dhikrId !== undefined && DHIKR_ID_PATTERN.test(dhikrId)) {
    return `/dzikir/${dhikrId}`;
  }

  return NOTIFICATION_CONFIG.DEFAULT_FALLBACK_ROUTE;
}

/**
 * Memformat timestamp milidetik menjadi string waktu lokal yang konsisten dan aman.
 *
 * @param timestamp - Epoch milidetik saat notifikasi diterima atau dijadwalkan.
 * @returns Representasi waktu berformat `"HH.mm.ss"` (atau `"-"` jika tidak valid).
 */
export function formatNotificationTimestamp(timestamp: number): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return "-";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Menentukan rute tujuan bawaan berdasarkan mode pengingat lokal.
 *
 * @param mode - Mode pemicu notifikasi lokal (`"instant"`, `"delayed"`, atau `"daily"`).
 * @returns Path rute tujuan yang valid di aplikasi.
 */
export function getDefaultLocalReminderRoute(mode: LocalReminderMode): string {
  if (mode === "delayed") return "/qibla";
  if (mode === "daily") return "/(tabs)";
  return "/notifications";
}

/**
 * Menyusun judul dan isi pesan notifikasi lokal sesuai mode dan durasi jeda aktual.
 *
 * @param mode - Mode pemicu notifikasi lokal (`"instant"`, `"delayed"`, atau `"daily"`).
 * @param delaySeconds - Durasi jeda dalam detik untuk mode `"delayed"`.
 * @returns Pasangan `title` dan `body` siap pakai untuk penjadwalan notifikasi.
 */
export function buildLocalReminderContent(
  mode: LocalReminderMode,
  delaySeconds: number = NOTIFICATION_CONFIG.DEFAULT_DELAY_SECONDS,
): { title: string; body: string } {
  if (mode === "instant") {
    return {
      title: "Uji Notifikasi Instan",
      body: "Notifikasi lokal langsung berhasil ditampilkan di perangkatmu.",
    };
  }
  if (mode === "delayed") {
    const safeSeconds = Math.max(1, Math.floor(delaySeconds));
    return {
      title: "Pengingat Dzikir Tertunda",
      body: `Pengingat dijadwalkan ${safeSeconds} detik dari saat ditekan. Ketuk untuk membuka Kompas Kiblat.`,
    };
  }
  const hh = String(NOTIFICATION_CONFIG.DAILY_DHIKR_HOUR).padStart(2, "0");
  const mm = String(NOTIFICATION_CONFIG.DAILY_DHIKR_MINUTE).padStart(2, "0");
  return {
    title: "Pengingat Dzikir Harian",
    body: `Waktunya dzikir rutin harian pukul ${hh}:${mm}.`,
  };
}

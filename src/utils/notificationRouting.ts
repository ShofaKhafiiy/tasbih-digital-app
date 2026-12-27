/**
 * @file Utilitas murni untuk memvalidasi payload notifikasi dan menentukan rute deep linking.
 * @layer Utils
 */

import { NOTIFICATION_CONFIG } from "@/constants/config";
import type { LocalReminderMode, NotificationPayloadData } from "@/types";
import type { DhikrReminderSlot } from "@/types/settings";

const ALLOWED_STATIC_ROUTES: ReadonlySet<string> = new Set([
  "/(tabs)",
  "/(tabs)/history",
  "/(tabs)/settings",
  "/qibla",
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
  if (typeof value !== "string") {
    return undefined;
  }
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
  if (!isPlainRecord(rawData)) {
    return {};
  }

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
 * Jika rute tidak tersedia atau tidak valid, mengembalikan fallback aman ke `"/(tabs)"`.
 *
 * @param payload - Muatan notifikasi hasil `parseNotificationPayload`.
 * @returns Path rute Expo Router yang aman untuk dinavigasikan.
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
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return "-";
  }
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Menentukan rute tujuan bawaan berdasarkan mode pengingat lokal agar ketukan notifikasi
 * dapat menguji perpindahan layar secara langsung.
 *
 * @param mode - Mode pemicu notifikasi lokal (`"instant"`, `"delayed"`, atau `"daily"`).
 * @returns Path rute tujuan yang valid di aplikasi.
 */
export function getDefaultLocalReminderRoute(mode: LocalReminderMode): string {
  if (mode === "delayed") {
    return "/qibla";
  }
  if (mode === "daily") {
    return "/(tabs)";
  }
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

/**
 * Memformat pasangan jam dan menit menjadi string waktu `"HH:MM"`.
 *
 * @param hour - Jam dalam rentang 0–23.
 * @param minute - Menit dalam rentang 0–59.
 * @returns String waktu terformat `"HH:MM"`.
 */
export function formatReminderClock(hour: number, minute: number): string {
  const safeHour = Math.max(0, Math.min(23, Math.floor(hour)));
  const safeMinute = Math.max(0, Math.min(59, Math.floor(minute)));
  return `${String(safeHour).padStart(2, "0")}:${String(safeMinute).padStart(2, "0")}`;
}

/**
 * Menggeser waktu pengingat harian sejumlah menit dengan pembungkusan 24 jam (1440 menit).
 *
 * @param hour - Jam awal (0–23).
 * @param minute - Menit awal (0–59).
 * @param deltaMinutes - Selisih menit perubahan (positif atau negatif).
 * @returns Objek `{ hour, minute }` baru dalam rentang 24 jam.
 */
export function stepReminderTime(
  hour: number,
  minute: number,
  deltaMinutes: number,
): { hour: number; minute: number } {
  const total = (((hour * 60 + minute + deltaMinutes) % 1440) + 1440) % 1440;
  return {
    hour: Math.floor(total / 60),
    minute: total % 60,
  };
}

/**
 * Menyusun konten notifikasi pengingat dzikir harian (pagi/petang) beserta rute deep link-nya.
 *
 * @param slot - Slot pengingat (`"morning"` atau `"evening"`).
 * @param hour - Jam terjadwal (0–23).
 * @param minute - Menit terjadwal (0–59).
 * @returns Judul, isi pesan, dan rute tujuan notifikasi.
 */
export function buildDailyDhikrSlotContent(
  slot: DhikrReminderSlot,
  hour: number,
  minute: number,
): { title: string; body: string; targetRoute: string } {
  const clock = formatReminderClock(hour, minute);
  if (slot === "morning") {
    return {
      title: "Waktunya Dzikir Pagi",
      body: `Awali hari dengan dzikir pagi (${clock}).`,
      targetRoute: "/dzikir/subhanallah",
    };
  }
  return {
    title: "Waktunya Dzikir Petang",
    body: `Luangkan waktu untuk dzikir petang (${clock}).`,
    targetRoute: "/(tabs)",
  };
}

/** Membuat label hari ringkas dari daftar hari 1..7. */
export function formatReminderDays(days: number[]): string {
  const labels: Record<number, string> = { 1: "Min", 2: "Sen", 3: "Sel", 4: "Rab", 5: "Kam", 6: "Jum", 7: "Sab" };
  const ordered = [2,3,4,5,6,7,1].filter((d) => days.includes(d));
  if (ordered.length === 7) return "Setiap hari";
  if (ordered.length === 0) return "Tidak ada hari";
  return ordered.map((d) => labels[d]).join(", ");
}

/** Menyusun konten notifikasi untuk pengingat fleksibel. */
export function buildFlexibleReminderContent(input: {
  label: string;
  hour: number;
  minute: number;
  dhikrId: string | null;
}): { title: string; body: string; targetRoute: string } {
  const clock = formatReminderClock(input.hour, input.minute);
  const targetRoute = input.dhikrId ? `/dzikir/${input.dhikrId}` : "/(tabs)";
  return {
    title: input.label || "Pengingat dzikir",
    body: `Waktunya dzikir (${clock}). Ketuk untuk mulai.`,
    targetRoute,
  };
}

/**
 * @file Utilitas murni untuk memvalidasi payload notifikasi dan menentukan rute deep linking.
 * @layer Utils
 */

import { NOTIFICATION_CONFIG } from "@/constants/config";
import type { NotificationPayloadData } from "@/types";

const ALLOWED_STATIC_ROUTES: ReadonlySet<string> = new Set([
    "/(tabs)",
    "/(tabs)/history",
    "/(tabs)/settings",
    "/qibla",
    "/notifications",
    "/counting",
    "/recap"
]);

const DHIKR_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const DHIKR_ROUTE_PATTERN = /^\/dzikir\/[a-zA-Z0-9_-]+$/;

/**
 * Memastikan nilai bertipe unknown adalah record objek biasa (bukan null atau array).
 */
function isPlainRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Memvalidasi dan mengekstrak string non-kosong dari properti payload.
 */
function readOptionalString(value: unknown): string | undefined {
    if (typeof value !== "string") {
        return undefined;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Mem-parsing muatan mentah (raw data) notifikasi menjadi NotificationPayloadData yang aman.
 *
 * @param rawData - Data payload mentah dari expo-notifications.
 * @returns Objek payload yang sudah tervalidasi tanpa tipe any.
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
        ...(Object.keys(extra).length > 0 ? { extra } : {})
    };
}

/**
 * Mencocokkan payload notifikasi terhadap whitelist rute valid aplikasi.
 * Jika rute tidak tersedia atau tidak valid, mengembalikan fallback aman ke "/(tabs)".
 *
 * @param payload - Muatan notifikasi hasil parseNotificationPayload.
 * @returns Path rute Expo Router yang aman untuk dinavigasikan.
 */
export function resolveNotificationRoute(payload: NotificationPayloadData): string {
    const screen = readOptionalString(payload.screen);
    if (screen !== undefined) {
        if (ALLOWED_STATIC_ROUTES.has(screen) || DHIKR_ROUTE_PATTERN.test(screen)) {
            return screen;
        }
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
 * @returns Representasi waktu berformat "HH.mm.ss" (atau "-" jika tidak valid).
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
        second: "2-digit"
    });
}

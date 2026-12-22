# 05 — Template Service & Hook Device Access (Modul 5)

Gunakan template ini saat soal modifikasi meminta akses perangkat keras / sensor di `src/services/` dan `src/hooks/` sesuai arsitektur proyek (`AGENTS.md`).

> **Paket yang sudah terpasang di proyek:** `expo-location`, `expo-sensors`, `expo-haptics`, `expo-notifications`, `expo-secure-store`, `expo-constants`.
> Jika soal meminta library lain (mis. `expo-document-picker`, `expo-camera`, `expo-battery`, `expo-clipboard`), pasang dulu via:
> ```bash
> npx expo install <nama-paket>
> ```

---

## Bagian A — Service Lokasi (`expo-location`)

Simpan di `src/services/<fitur>LocationService.ts`:

```ts
/**
 * @file Layanan pembungkus expo-location untuk izin foreground dan koordinat GPS.
 * @layer Services / Device
 */

import * as Location from "expo-location";

export type SimplePermissionStatus = "granted" | "denied" | "undetermined";

export interface SimpleLocationData {
  latitude: number;
  longitude: number;
  accuracy: number | null;
}

/** Meminta izin lokasi foreground ke sistem operasi. */
export async function requestLocationPermission(): Promise<SimplePermissionStatus> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === Location.PermissionStatus.GRANTED) return "granted";
    if (status === Location.PermissionStatus.DENIED) return "denied";
    return "undetermined";
  } catch (error) {
    console.error("[deviceLocationService.requestLocationPermission]", error);
    throw new Error("Gagal meminta izin lokasi perangkat.");
  }
}

/** Mengambil koordinat GPS terkini dengan fallback null-safety pada accuracy. */
export async function getDeviceCoordinates(): Promise<SimpleLocationData> {
  try {
    const result = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: result.coords.latitude,
      longitude: result.coords.longitude,
      accuracy: result.coords.accuracy ?? null,
    };
  } catch (error) {
    console.error("[deviceLocationService.getDeviceCoordinates]", error);
    throw new Error("Gagal membaca koordinat GPS perangkat.");
  }
}
```

---

## Bagian B — Service & Hook Sensor Real-Time (`expo-sensors` + Cleanup `.remove()`)

Gunakan pola ini untuk `Magnetometer`, `Accelerometer`, `Gyroscope`, atau `Barometer` (ganti nama sensor sesuai kebutuhan soal).

### 1. Service Sensor (`src/services/<sensor>Service.ts`)

```ts
/**
 * @file Layanan pembungkus sensor perangkat dari expo-sensors dengan cleanup listener.
 * @layer Services / Device
 */

import { Accelerometer } from "expo-sensors";

export interface SensorAxisData {
  x: number;
  y: number;
  z: number;
}

/** Mengecek apakah sensor tersedia di perangkat saat ini. */
export async function isSensorAvailable(): Promise<boolean> {
  try {
    return await Accelerometer.isAvailableAsync();
  } catch (error) {
    console.error("[sensorService.isSensorAvailable]", error);
    return false;
  }
}

/** Berlangganan pembaruan sensor dan mengembalikan fungsi cleanup `.remove()`. */
export function subscribeSensor(
  intervalMs: number,
  onData: (data: SensorAxisData) => void
): () => void {
  Accelerometer.setUpdateInterval(intervalMs);
  const subscription = Accelerometer.addListener((reading) => {
    onData({
      x: reading.x ?? 0,
      y: reading.y ?? 0,
      z: reading.z ?? 0,
    });
  });

  return () => {
    subscription.remove();
  };
}
```

### 2. Custom Hook Sensor (`src/hooks/useDeviceSensor.ts`)

```ts
/**
 * @file Custom hook untuk mengelola siklus hidup listener sensor dan cleanup otomatis.
 * @layer Hooks / Device
 */

import { useEffect, useState } from "react";

import {
  isSensorAvailable,
  type SensorAxisData,
  subscribeSensor,
} from "@/services/sensorService";

/** Membaca data sensor secara real-time dengan cleanup saat komponen unmount. */
export function useDeviceSensor(intervalMs: number = 200) {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [data, setData] = useState<SensorAxisData>({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | null = null;

    async function start() {
      const available = await isSensorAvailable();
      if (!isMounted) return;

      setIsAvailable(available);
      if (!available) return;

      unsubscribe = subscribeSensor(intervalMs, (reading) => {
        if (isMounted) setData(reading);
      });
    }

    start();

    return () => {
      isMounted = false;
      unsubscribe?.();
    };
  }, [intervalMs]);

  return { isAvailable, data };
}
```

---

## Bagian C — Snippet Cepat Haptic Feedback (`expo-haptics`, sudah terpasang)

Cocok jika soal meminta menambahkan getaran saat kondisi tertentu terpenuhi (mis. arah Kiblat sejajar atau tombol ditekan):

```ts
import * as Haptics from "expo-haptics";

// Getaran sukses (mis. saat arah Kiblat sejajar atau data berhasil dimuat)
await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

// Getaran ketukan ringan saat tombol ditekan
await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
```

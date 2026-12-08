# Blueprint: Layer Layanan Eksternal (`src/services/`)

> **Aturan Kunci:** Mengisolasi seluruh komunikasi eksternal (HTTP API, `storageService.ts`, `expo-secure-store`, klien cloud, akses perangkat, dan notifikasi); bebas dari komponen UI dan React Context, serta wajib mencatat error dengan prefiks `[NamaModul.namaFungsi]`.

```ts
/**
 * @file Layanan akses data jarak jauh dan penyimpanan lokal untuk entitas generik.
 * @layer Services
 */

import { SERVICE_CONFIG, STORAGE_KEYS } from "@/constants/config";
import { getStorageJson, setStorageJson } from "@/services/storageService";
import type { ApiResponse, EntityItem, EntityPayload } from "@/types";

/**
 * Memvalidasi dan menormalisasi data entitas yang dibaca dari penyimpanan lokal.
 * @param raw Data mentah hasil parsing JSON.
 * @returns Daftar entitas yang valid.
 */
function sanitizeEntityList(raw: unknown): EntityItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is EntityItem =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as EntityItem).id === "string" &&
      typeof (item as EntityItem).title === "string"
  );
}

/**
 * Mengambil daftar entitas dari endpoint API eksternal dengan validasi status HTTP.
 * @returns Objek ApiResponse berisi daftar entitas atau pesan kegagalan aman.
 */
export async function fetchEntityList(): Promise<ApiResponse<EntityItem[]>> {
  try {
    const response = await fetch(`${SERVICE_CONFIG.API_BASE_URL}/entities`);
    if (!response.ok) {
      return { success: false, data: [], message: `Permintaan gagal (${response.status}).` };
    }
    const parsed: unknown = await response.json();
    const sanitized = sanitizeEntityList(parsed);
    await setStorageJson(STORAGE_KEYS.ENTITY_CACHE, sanitized);
    return { success: true, data: sanitized, message: "OK" };
  } catch (error) {
    console.error("[entityService.fetchEntityList]", error);
    const cached = await getStorageJson<EntityItem[]>(STORAGE_KEYS.ENTITY_CACHE, sanitizeEntityList, []);
    return { success: false, data: cached, message: "Gagal memuat data terbaru." };
  }
}

/**
 * Membuat entitas baru melalui payload tervalidasi tanpa membocorkan detail rahasia.
 * @param payload Data pembuatan entitas.
 * @returns Hasil operasi pembuatan entitas.
 */
export async function createEntity(payload: EntityPayload): Promise<ApiResponse<EntityItem | null>> {
  try {
    const response = await fetch(`${SERVICE_CONFIG.API_BASE_URL}/entities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return { success: false, data: null, message: "Gagal menyimpan entitas." };
    }
    const created = (await response.json()) as EntityItem;
    return { success: true, data: created, message: "Entitas berhasil dibuat." };
  } catch (error) {
    console.error("[entityService.createEntity]", error);
    return { success: false, data: null, message: "Terjadi gangguan jaringan." };
  }
}
```

## Checklist Kepatuhan Layer

- [ ] Bebas impor dari `react`, `src/app/`, `src/components/`, dan `src/context/`.
- [ ] Seluruh `catch` mencatat error dengan format `[namaService.namaFungsi]` tanpa mencetak token atau rahasia.
- [ ] Data penyimpanan lokal melewati `getStorageJson`/`setStorageJson` dengan fungsi `sanitize`, sedangkan URL/key berasal dari `src/constants/config.ts`.

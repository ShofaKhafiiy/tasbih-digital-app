# Blueprint: Layer Token Desain & Konfigurasi (`src/constants/`)

> **Aturan Kunci:** Memusatkan seluruh token desain (`colors`, `spacing`, `typography`) dan konfigurasi aplikasi (`STORAGE_KEYS`, batas numerik, URL publik, durasi timer) menggunakan `as const`; dilarang menyimpan kredensial privat di sini.

```ts
/**
 * @file Konfigurasi terpusat dan batas numerik aplikasi.
 * @layer Constants
 */

/**
 * Kunci penyimpanan lokal yang digunakan oleh layanan persistensi.
 */
export const STORAGE_KEYS = {
  ENTITY_CACHE: "@app/entity_cache",
  PREFERENCES: "@app/preferences",
} as const;

/**
 * Batas validasi dan konfigurasi operasi entitas.
 */
export const ENTITY_LIMITS = {
  MIN_TITLE_LENGTH: 3,
  MAX_ITEMS_CACHED: 50,
  REQUEST_TIMEOUT_MS: 8000,
} as const;

/**
 * Konfigurasi endpoint publik dan parameter default layanan eksternal.
 */
export const SERVICE_CONFIG = {
  API_BASE_URL: "https://api.example.com/v1",
} as const;
```

## Checklist Kepatuhan Layer

- [ ] Seluruh objek konstanta ditandai `as const` dan terdokumentasi dengan JSDoc berbahasa Indonesia.
- [ ] Tidak ada rahasia, token JWT, atau API key privat yang ditulis literal di file konstanta.
- [ ] Lapisan ini berdiri independen tanpa bergantung pada `services/`, `hooks/`, `context/`, maupun `components/`.

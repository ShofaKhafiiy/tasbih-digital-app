# Blueprint: Layer Kontrak Tipe (`src/types/`)

> **Aturan Kunci:** Seluruh model domain, DTO, union type, dan respons generik didefinisikan eksplisit tanpa `any`, lalu diekspor ulang melalui *barrel file* `src/types/index.ts`.

```ts
/**
 * @file Kontrak tipe domain dan payload untuk entitas generik aplikasi.
 * @layer Types
 */

/**
 * Status siklus hidup entitas.
 */
export type EntityStatus = "active" | "archived";

/**
 * Representasi satu record entitas pada domain aplikasi.
 */
export interface EntityItem {
  readonly id: string;
  title: string;
  status: EntityStatus;
  updatedAt: string;
}

/**
 * Payload input untuk pembuatan atau pembaruan entitas.
 */
export interface EntityPayload {
  title: string;
  description?: string;
}

/**
 * Pembungkus respons operasi asinkron yang aman terhadap tipe.
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

/**
 * Hasil validasi murni dengan union type diskriminatif.
 */
export type ValidationResult<T> =
  | { valid: true; value: T }
  | { valid: false; errorMessage: string };
```

## Checklist Kepatuhan Layer

- [ ] Nol penggunaan tipe `any`; gunakan `unknown` atau generic `<T>` untuk tipe dinamis.
- [ ] Seluruh tipe publik diekspor ulang pada `src/types/index.ts`.
- [ ] Tidak mengimpor kode implementasi dari lapisan di atasnya.

# Blueprint: Layer Dataset Statis (`src/data/`)

> **Aturan Kunci:** Menyimpan dataset statis aplikasi yang bersifat *read-only* dan bertipe eksplisit dari `src/types/`, tanpa logika efek samping atau I/O.

```ts
/**
 * @file Dataset statis referensi entitas bawaan aplikasi.
 * @layer Data
 */

import type { EntityItem } from "@/types";

/**
 * Daftar entitas bawaan yang tersedia secara lokal tanpa panggilan jaringan.
 */
export const DEFAULT_ENTITIES: readonly EntityItem[] = [
  {
    id: "entity-default-1",
    title: "Entitas Referensi Pertama",
    status: "active",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
] as const;
```

## Checklist Kepatuhan Layer

- [ ] Seluruh dataset diberi tipe kontrak eksplisit dari `src/types/` dan ditandai `readonly` / `as const`.
- [ ] Tidak memuat fungsi I/O, mutasi runtime, maupun kredensial rahasia.
- [ ] Simbol dataset yang diekspor dilengkapi komentar JSDoc berbahasa Indonesia.

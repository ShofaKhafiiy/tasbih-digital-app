# Blueprint: Layer Utilitas Murni (`src/utils/`)

> **Aturan Kunci:** Seluruh fungsi wajib bersifat murni (*pure functions*), deterministik, immutabel, tanpa React hook, tanpa I/O, dan hanya bergantung pada `src/types/` serta `src/constants/`.

```ts
/**
 * @file Fungsi utilitas murni untuk validasi dan normalisasi payload entitas.
 * @layer Utils
 */

import { ENTITY_LIMITS } from "@/constants/config";
import type { EntityPayload, ValidationResult } from "@/types";

/**
 * Membersihkan spasi dan memvalidasi payload entitas sebelum dikirim ke layanan.
 * @param payload Masukan mentah dari formulir entitas.
 * @returns Hasil validasi beserta payload yang telah dinormalisasi.
 */
export function validateEntityPayload(payload: EntityPayload): ValidationResult<EntityPayload> {
  const cleanTitle = payload.title.trim();

  if (cleanTitle.length < ENTITY_LIMITS.MIN_TITLE_LENGTH) {
    return {
      valid: false,
      errorMessage: `Judul minimal ${ENTITY_LIMITS.MIN_TITLE_LENGTH} karakter.`,
    };
  }

  return {
    valid: true,
    value: {
      ...payload,
      title: cleanTitle,
    },
  };
}
```

## Checklist Kepatuhan Layer

- [ ] Tidak mengimpor `react`, `react-native`, `src/hooks/`, `src/context/`, maupun `src/services/`.
- [ ] Tidak memutasi argumen input secara langsung; selalu mengembalikan objek atau array baru.
- [ ] Seluruh nilai ambang atau batas numerik diambil dari `src/constants/config.ts`.

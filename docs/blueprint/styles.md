# Blueprint: Layer Styling Modular (`src/styles/`)

> **Aturan Kunci:** Seluruh gaya visual dibangun dengan `StyleSheet.create()` menggunakan token desain dari `src/constants/`, dipecah per modul fitur pada `src/styles/components/<fitur>.ts`, dan digabungkan di `src/styles/components.ts`.

```ts
/**
 * @file Definisi gaya visual modular untuk fitur entitas generik.
 * @layer Styles
 */

import { StyleSheet } from "react-native";
import { borderRadius, spacing, type ThemeColors } from "@/constants";

/**
 * Membuat kumpulan style fitur entitas berdasarkan palet warna tema aktif.
 * @param colors Palet warna tema aktif dari ThemeContext.
 * @returns Objek StyleSheet untuk komponen fitur entitas.
 */
export function createEntityStyles(colors: ThemeColors) {
  return StyleSheet.create({
    cardContainer: {
      padding: spacing.md,
      borderRadius: borderRadius.md,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardBody: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    cardTitle: {
      color: colors.textPrimary,
    },
  });
}
```

## Checklist Kepatuhan Layer

- [ ] Seluruh nilai warna, jarak, radius, dan tipografi merujuk ke token `src/constants/` (tanpa *magic number* warna/ukuran acak).
- [ ] Gaya baru ditambahkan ke file fitur di `src/styles/components/<fitur>.ts` dan didaftarkan di `src/styles/components.ts`.
- [ ] Tidak mengimpor lapisan `services/` atau komponen `src/components/`.

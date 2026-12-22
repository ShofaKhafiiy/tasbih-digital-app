# Blueprint: Layer Komponen UI (`src/components/`)

> **Aturan Kunci:** Komponen bersifat presentasional, menerima data dan *callback* melalui `props` bertipe eksplisit, menggunakan token/style dari `useAppStyles()`, dan bebas dari panggilan `src/services/` secara langsung.

```tsx
/**
 * @file Kartu presentasional untuk menampilkan ringkasan satu entitas.
 * @layer Components
 */

import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useAppStyles } from "@/styles";
import type { EntityItem } from "@/types";

/**
 * Properti komponen EntityCard.
 */
export interface EntityCardProps {
  /** Data entitas yang akan dirender. */
  item: EntityItem;
  /** Penanda proses pengiriman sedang berjalan untuk mencegah klik ganda. */
  isSubmitting?: boolean;
  /** Handler opsional saat kartu ditekan. */
  onPress?: (id: string) => void;
}

/**
 * Merender kartu entitas dengan proteksi status pemuatan dan pelabelan aksesibilitas.
 * @param props Properti komponen EntityCard.
 * @returns Elemen kartu UI entitas.
 */
export function EntityCard({ item, isSubmitting = false, onPress }: EntityCardProps) {
  const styles = useAppStyles();

  const handlePress = (): void => {
    if (isSubmitting || !onPress) return;
    onPress(item.id);
  };

  return (
    <Pressable
      style={styles.cardContainer}
      onPress={handlePress}
      disabled={isSubmitting || !onPress}
      accessibilityRole="button"
      accessibilityLabel={`Entitas ${item.title}`}
    >
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        {isSubmitting ? <ActivityIndicator /> : null}
      </View>
    </Pressable>
  );
}
```

## Checklist Kepatuhan Layer

- [ ] Antarmuka `Props` didefinisikan eksplisit tanpa tipe `any` dan didokumentasikan dengan JSDoc.
- [ ] Tidak mengimpor modul dari `src/services/` maupun memanggil I/O secara langsung.
- [ ] Kontrol interaktif menonaktifkan interaksi dan menampilkan indikator pemuatan saat `isSubmitting === true`.

# Blueprint: Layer Rute dan Layar (`src/app/`)

> **Aturan Kunci:** File di `src/app/` hanya bertugas mengomposisikan halaman, navigasi Expo Router, dan konfirmasi antarmuka; dilarang memanggil I/O eksternal (`fetch`, `AsyncStorage`, `expo-secure-store`, klien cloud, API perangkat, atau `expo-notifications`) secara langsung.

```tsx
/**
 * @file Layar detail entitas untuk menampilkan ringkasan dan aksi utama.
 * @layer App
 */

import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { EntityCard } from "@/components/entity/EntityCard";
import { useEntityDetail } from "@/hooks/useEntityDetail";
import { useAppStyles } from "@/styles";

/**
 * Merender layar detail entitas berdasarkan parameter rute dinamis.
 * @returns Elemen React layar detail entitas.
 */
export default function EntityDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const styles = useAppStyles();
  const { entity, isLoading, errorMessage, removeEntity } = useEntityDetail(id ?? "");

  const handleConfirmDelete = (): void => {
    Alert.alert("Konfirmasi", "Hapus entitas ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => {
          void removeEntity().then((ok) => {
            if (ok) router.back();
          });
        },
      },
    ]);
  };

  if (isLoading) {
    return (
      <View style={styles.screenCentered}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!entity || errorMessage) {
    return (
      <View style={styles.screenCentered}>
        <Text>{errorMessage ?? "Data tidak ditemukan."}</Text>
      </View>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <EntityCard item={entity} />
      <Pressable onPress={handleConfirmDelete} accessibilityRole="button">
        <Text>Hapus Entitas</Text>
      </Pressable>
    </View>
  );
}
```

## Checklist Kepatuhan Layer

- [ ] Menggunakan `export default function` dan parameter rute bertipe eksplisit via `useLocalSearchParams`.
- [ ] Seluruh operasi I/O didelegasikan ke `src/hooks/` atau `src/context/`.
- [ ] Menampilkan state pemuatan dan pesan kegagalan tanpa melakukan *crash* saat data bernilai `null`.

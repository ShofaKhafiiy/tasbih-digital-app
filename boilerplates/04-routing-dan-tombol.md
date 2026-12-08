# 04 — Template Routing & Tombol Navigasi

## 1. Daftarkan Rute di `src/app/_layout.tsx`

Tambahkan di dalam `<Stack>` pada `AppShell`:

```tsx
<Stack.Screen name="nama_halaman" options={{ title: "Judul Halaman" }} />
```

*(Ganti `name="nama_halaman"` sesuai nama file di `src/app/<nama_halaman>.tsx`).*

---

## 2. Tambah Tombol Navigasi di Halaman Utama (`src/app/(tabs)/index.tsx`) atau Pengaturan (`settings.tsx`)

1. Pastikan `router` sudah di-impor dari `expo-router`:
   ```tsx
   import { router } from "expo-router";
   ```

2. Tambahkan tombol di dalam JSX:
   ```tsx
   <Pressable
     onPress={() => router.push("/nama_halaman")}
     style={[global.ghostButton, { marginBottom: 12 }]}
     accessibilityRole="button"
   >
     <Text style={global.ghostButtonText}>Buka Halaman Baru</Text>
   </Pressable>
   ```

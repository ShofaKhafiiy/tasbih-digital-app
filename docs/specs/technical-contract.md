# Kontrak Teknis — Tasbih Digital App

> **Korelasi Lintas Dokumen Langsung:** Batas ketergantungan antar-lapisan dan standar kode atomik didefinisikan di [`../ARCHITECTURE.md`](../ARCHITECTURE.md).

Dokumen ini menetapkan kontrak teknis mandiri bagi stack React Native, Expo, dan TypeScript meliputi antarmuka UI & navigasi, pemrograman asinkron & konsumsi API, persistensi & autentikasi cloud, akses perangkat native, serta notifikasi lokal dan push jarak jauh.

---

## 1. Kontrak Antarmuka Utama (*UI, Navigasi, API, Auth, Perangkat, dan Notifikasi*)

### 1.1 Antarmuka UI dan Navigasi Berbasis Berkas (Expo Router)
- **Komponen UI Inti (`react-native` & `@expo/vector-icons`):** Layar dan komponen dibangun menggunakan komponen dasar (`<View>`, `<Text>`, `<Image>`, `<Button>`, `<Pressable>`, `<TextInput>`, `<ScrollView>`, `<FlatList>` dengan `data`, `renderItem`, `keyExtractor`), penataan gaya Flexbox melalui `StyleSheet.create()`, serta ikon dari `@expo/vector-icons`.
- **Manajemen State & Hook (`react`):** State lokal memakai `useState<T>()`, efek samping & siklus hidup memakai `useEffect()` dengan *dependency array* eksplisit, referensi non-render memakai `useRef()`, komputasi memoized memakai `useMemo()`, serta state global melalui React Context API (`createContext`, `<Context.Provider>`, `useContext`).
- **Routing & Navigator (`expo-router`):**
  - Struktur rute mengikuti sistem berkas di `src/app/`: halaman normal, `index.tsx`, rute privat (`_...`), grup rute (`(group)`), rute dinamis (`[id].tsx`), *catch-all route* (`[...slug].tsx`), dan layout (`_layout.tsx` dengan `<Slot />`, `<Stack />`, `<Stack.Screen />`, Tabs, maupun Drawer).
  - Navigasi deklaratif menggunakan `<Link href="...">` dan navigasi imperatif menggunakan `useRouter()` / `router` (`push()`, `replace()`, `back()`, `canGoBack()`, `dismiss()`, `dismissAll()`, `dismissTo()`).
  - Pembacaan parameter rute dinamis atau kueri menggunakan `useLocalSearchParams()`, dan pembaruan parameter menggunakan `router.setParams()`.

### 1.2 Pemrograman Asinkron dan Kontrak REST API
- **Eksekusi Asinkron:** Operasi jaringan dan I/O dijalankan secara non-blocking menggunakan fungsi `async`/`await`, konstruktor `new Promise<T>((resolve, reject) => ...)`, serta rantai `.then()`.
- **Komunikasi HTTP (`fetch`):** Permintaan ke endpoint eksternal memakai `fetch()` dengan metode HTTP standar (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), header, token otorisasi, dan body JSON sesuai kebutuhan operasi.
- **Kontrak Pembungkus Layanan:** Seluruh fungsi pemanggilan API di `src/services/` mengembalikan kontrak generik `ApiResponse<T>` (`{ success: boolean; data: T; message: string }`) sehingga lapisan UI menerima bentuk respons yang konsisten.

### 1.3 Autentikasi, Cloud CRUD, dan Guard Navigasi (Supabase)
- **Klien Supabase & Adaptor Penyimpanan:** `@supabase/supabase-js` diinisialisasi sebagai *singleton* di `src/services/` dengan `persistSession: true`, `detectSessionInUrl: false`, serta `ExpoSecureStoreAdapter` (`getItem`, `setItem`, `removeItem` berbasis `expo-secure-store`).
- **Operasi Autentikasi (`authService`):**
  - Pendaftaran: `supabase.auth.signUp({ email, password, options: { data } })`.
  - Masuk: `supabase.auth.signInWithPassword({ email, password })`.
  - Keluar: `supabase.auth.signOut()` (membatalkan sesi cloud dan menghapus token lokal terenkripsi).
  - Sesi & Langganan: `supabase.auth.getSession()` untuk pemulihan sesi awal (*auto-rehydration*) dan `supabase.auth.onAuthStateChange()` untuk pembaruan state real-time (`SIGNED_IN`, `SIGNED_OUT`, `TOKEN_REFRESHED`), wajib dibersihkan dengan `.unsubscribe()` saat komponen dilepas.
- **Kontrak `AuthContext` & Route Protection Guard:**
  - `AuthContext` menyediakan `user`, `session`, `isLoading`, `signIn`, `signUp`, dan `signOut`.
  - Root layout (`src/app/_layout.tsx`) memeriksa segmen rute aktif menggunakan `useSegments()` dari `expo-router`: pengguna tanpa sesi pada rute di luar grup `(auth)` diarahkan ke `/(auth)/login`; pengguna yang telah terautentikasi di dalam grup `(auth)` diarahkan ke rute utama aplikasi.
  - Selama `isLoading === true`, render rute privat ditahan oleh *anti-flicker loading shield* (`<ActivityIndicator />` / splash guard) agar tidak terjadi kilatan layar login.
- **Operasi Cloud CRUD (`supabase`):** Kueri tipe-aman memakai antarmuka berantai `supabase.from('<table>').select(...)`, `.order(...)`, `.insert(...)`, `.update(...)`, dan `.delete(...)`.

### 1.4 Akses Perangkat Native (Expo Device Access)
- **Lokasi / GPS (`expo-location`):** Meminta izin foreground melalui `Location.requestForegroundPermissionsAsync()` dan mengambil koordinat terkini melalui `Location.getCurrentPositionAsync()` hanya ketika status izin adalah `"granted"`.
- **Pemilih Dokumen (`expo-document-picker`):** Memanggil `DocumentPicker.getDocumentAsync(options)` (mendukung opsi seperti `multiple`, `type`, `copyToCacheDirectory`, `base64`) tanpa izin eksplisit OS dan memeriksa hasil diskriminatif `!result.canceled`.
- **Kamera (`expo-camera`):** Memeriksa serta meminta izin melalui hook `useCameraPermissions()` (`[permission, requestPermission]`), lalu merender komponen `<CameraView>` dengan properti `facing` dan ukuran tata letak eksplisit (`flex: 1`) hanya setelah `permission.granted` bernilai `true`.

### 1.5 Notifikasi Lokal dan Push Jarak Jauh (`expo-notifications`)
- **Handler Latar Depan:** Konfigurasi `Notifications.setNotificationHandler({ handleNotification })` di tingkat modul untuk menentukan tampilan spanduk (`shouldShowAlert` / perilaku tampilan), suara (`shouldPlaySound`), dan lencana (`shouldSetBadge`) saat aplikasi aktif.
- **Penjadwalan & Pembatalan Lokal:**
  - `Notifications.scheduleNotificationAsync({ content, trigger })` mendukung pemicu instan (`trigger: null`), tertunda (`{ seconds }`), maupun berulang harian (`SchedulableTriggerInputTypes`), dan mengembalikan string ID notifikasi unik.
  - Pembatalan menggunakan `cancelScheduledNotificationAsync(notificationId)`, `cancelAllScheduledNotificationsAsync()`, dan `dismissAllNotificationsAsync()`.
- **Registrasi Token Push Jarak Jauh:**
  1. Validasi perangkat keras fisik dengan `Device.isDevice` dari `expo-device`.
  2. Konfigurasi saluran notifikasi Android 8.0+ melalui `Notifications.setNotificationChannelAsync('default', { name, importance: Notifications.AndroidImportance.MAX, ... })`.
  3. Verifikasi/permintaan izin menggunakan `Notifications.getPermissionsAsync()` dan `Notifications.requestPermissionsAsync()`.
  4. Pengambilan token unik perangkat melalui `Notifications.getExpoPushTokenAsync({ projectId })` dengan `projectId` yang dibaca dari `expo-constants`, serta penyalinan uji melalui `expo-clipboard` bila diperlukan.
- **Siklus Hidup & Deep Linking:**
  - Penanganan *foreground* via `addNotificationReceivedListener`.
  - Penanganan interaksi ketukan (*background*) via `addNotificationResponseReceivedListener`.
  - Penanganan peluncuran dari kondisi tertutup (*cold-start*) via `getLastNotificationResponseAsync()`.
  - Ekstraksi payload `data` untuk navigasi dalam aplikasi menggunakan `router.push()`, disertai pembersihan seluruh listener melalui `.remove()` di *cleanup* `useEffect`.

---

## 2. Skema Data, Model, dan Struktur Penyimpanan

### 2.1 Kontrak Tipe TypeScript
Seluruh struktur data didefinisikan menggunakan `interface`, `type`, *union type* (`|`), properti opsional (`?`), `readonly`, dan `as const` tanpa tipe `any`:
- **Respons Generik API:** `ApiResponse<T>` (`success: boolean`, `data: T`, `message: string`).
- **Kontrak Autentikasi:** `AuthCredentials` (`email`, `password`), `SignUpPayload` (`email`, `password`, metadata opsional), `AuthUser`, dan `AuthContextValue`.
- **Kontrak Izin & Perangkat:** `PermissionResponse` / `PermissionStatus` (`"granted" | "denied" | "undetermined"`), `LocationObject` & `LocationObjectCoords` (`latitude`, `longitude`, `accuracy`), serta union type `DocumentPickerResult` (`DocumentPickerSuccessResult` dengan `assets: DocumentPickerAsset[]` meliputi `name`, `size`, `mimeType`, `uri` vs `DocumentPickerCanceledResult`).
- **Kontrak Push Notification:** `ExponentPushToken[...]` dan payload HTTP POST ke `https://exp.host/--/api/v2/push/send` (`to`, `title`, `body`, `sound`, `data`).

### 2.2 Batas Persistensi Tiga Tingkat (*Local Storage Boundary*)

| Jenis Penyimpanan | Mekanisme Dasar | Keamanan | Peruntukan Data |
| :--- | :--- | :--- | :--- |
| **`@react-native-async-storage/async-storage`** | Key-value SQLite | Teks biasa (*plaintext*) | Preferensi non-sensitif (tema, pengaturan tampilan, cache ringan) yang wajib melalui `storageService.ts` + `sanitize()`. |
| **`expo-secure-store`** | Keychain iOS & Keystore Android | Terenkripsi perangkat keras | Token Akses JWT, Token Refresh, dan kredensial sensitif (diakses melalui `setItemAsync`, `getItemAsync`, `deleteItemAsync`). |
| **`expo-sqlite`** | Database SQLite relasional lokal | File terstruktur lokal | Penyimpanan offline terstruktur menggunakan `openDatabaseSync()`, `execSync()`, dan `runSync()` bila diperlukan mode luring berskala besar. |

### 2.3 Basis Data Cloud & Row Level Security (PostgreSQL / Supabase)
- Tabel cloud pada PostgreSQL Supabase wajib mengaktifkan **Row Level Security (RLS)** (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`).
- Setiap baris data pengguna menyertakan kolom kepemilikan (`user_id` merujuk `auth.uid()`) dan kebijakan RLS memastikan operasi `SELECT`, `INSERT`, `UPDATE`, dan `DELETE` hanya dapat mengakses baris milik pengguna terautentikasi (**multitenancy**).

---

## 3. Kontrak Format Output dan Validasi Input

### 3.1 Validasi Formulir dan UX Seluler
- Seluruh input teks kredensial maupun pengenal pengguna wajib dibersihkan dari spasi awal/akhir dengan `.trim()` sebelum validasi maupun pengiriman ke layanan.
- Komponen `<TextInput>` untuk email wajib mengonfigurasi `keyboardType="email-address"`, `autoCapitalize="none"`, dan `autoCorrect={false}`.
- Kata sandi harus memenuhi batas panjang minimal sebelum dikirim ke endpoint autentikasi.
- Tombol pengirim pada operasi asinkron wajib menonaktifkan interaksi ganda (`disabled={isLoading}`) dan menampilkan `<ActivityIndicator />` selama proses berlangsung.

### 3.2 Keamanan Null (*Null Safety*) dan Validasi Respons
- Penanganan nilai `null` atau `undefined` wajib menggunakan *nullish coalescing* (`??`), *conditional rendering* (`&&`, `? :`), atau *early return* JSX sebelum mengakses properti turunan (seperti `location.coords.latitude` atau `document.size`).
- Setiap respons `fetch()` wajib memeriksa `response.ok` sebelum memanggil `response.json()` dan memvalidasi bentuk data sebelum disimpan ke state atau penyimpanan lokal.
- Data dari `AsyncStorage` wajib disanitasi agar data korup atau versi lama tidak memicu galat tipe saat runtime.

---

## 4. Pemetaan Kode Status dan Penanganan Error

| Kondisi / Kode | Sifat (*Retryable* / Terminal) | Perilaku Sistem dan Pesan Terstruktur |
| :--- | :--- | :--- |
| HTTP `200` / `201` (Respons API sukses) | Sukses | Validasi struktur payload JSON, kembalikan `ApiResponse` dengan `success: true`, dan perbarui state atau cache non-sensitif. |
| HTTP `404` (*Resource* tidak ditemukan) | Terminal | Catat ringkasan konteks di service, kembalikan `success: false` dengan pesan informatif tanpa *crash*. |
| HTTP `500` atau kegagalan jaringan `fetch()` | *Retryable* (khusus operasi `GET`/idempoten) | Tangkap error pada blok `try/catch`, catat log `[NamaService.namaFungsi]`, dan tampilkan pesan kegagalan jaringan yang aman bagi pengguna. |
| Kredensial autentikasi tidak valid | Terminal | Kembalikan pesan error ramah dari respons Supabase Auth di UI tanpa mencetak token atau kata sandi ke log. |
| Sesi JWT kedaluwarsa atau token tidak ditemukan | Terminal | Hapus sesi aktif, perbarui `AuthContext` menjadi `user: null`, dan biarkan *Route Protection Guard* mengalihkan ke `/(auth)/login`. |
| Pelanggaran atau penolakan RLS Supabase | Terminal | Kembalikan array kosong atau respons penolakan izin dari Postgres; tampilkan pesan kegagalan akses data tanpa membocorkan struktur tabel. |
| Status izin perangkat `denied` / `undetermined` | Terminal (memerlukan aksi izin pengguna) | Hentikan akses fitur perangkat (`location`, `camera`, `notifications`), tampilkan umpan balik penolakan izin atau tombol permintaan ulang izin. |
| `DocumentPickerCanceledResult` (`canceled === true`) | Terminal (dibatalkan pengguna) | Jangan ubah state dokumen aktif; keluar secara normal (*early return*) tanpa menampilkan error. |
| Pengambilan `ExponentPushToken` pada emulator/simulator | Terminal | `Device.isDevice === false` menghentikan permintaan token secara aman dan memberi tahu bahwa notifikasi push jarak jauh memerlukan perangkat fisik. |
| Muatan notifikasi tidak memiliki rute tujuan valid | Terminal | Tangani payload di dispatcher secara aman dan arahkan ke rute beranda default agar aplikasi tidak gagal navigasi. |

---

## 5. Integrasi Eksternal, Antarmuka Perangkat Keras, dan Variabel Lingkungan

### 5.1 Variabel Lingkungan (`.env` & `.env.example`)
- `EXPO_PUBLIC_SUPABASE_URL`: URL proyek Supabase aktif untuk inisialisasi klien PostgreSQL & Auth.
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`: Kunci publik anonim Supabase (keamanan data dijaga penuh oleh kebijakan RLS berbasis JWT `auth.uid()` di sisi server).
- Seluruh berkas `.env` wajib dikecualikan oleh `.gitignore`; hanya templat `.env.example` tanpa nilai rahasia nyata yang boleh disimpan di repositori.

### 5.2 Layanan Push Eksternal (Expo Push Service & FCM HTTP v1)
- Pengiriman notifikasi push Android menggunakan arsitektur **FCM HTTP v1** melalui **Expo Push Service** (`POST https://exp.host/--/api/v2/push/send`) dengan otentikasi OAuth 2.0:
  - `google-services.json`: konfigurasi sisi klien Android yang dirujuk melalui `app.json` (`android.googleServicesFile`).
  - Kunci Akun Layanan Firebase (Admin SDK JSON): diunggah satu kali ke kredensial EAS (*EAS Credentials*) dan **dilarang** disertakan di dalam kode sumber atau bundel aplikasi.

### 5.3 Antarmuka Perangkat Keras Terkelola
- **GPS / Lokasi (`expo-location`):** Pengambilan koordinat foreground (`latitude`, `longitude`, `accuracy`).
- **Penyimpanan Dokumen (`expo-document-picker`):** Akses berkas lokal pengguna (`name`, `size`, `mimeType`, `uri`).
- **Kamera (`expo-camera`):** Pratinjau kamera depan/belakang berbasis `<CameraView>`.
- **Sistem Notifikasi & Perangkat (`expo-notifications`, `expo-device`, `expo-constants`, `expo-clipboard`):** Verifikasi perangkat fisik, saluran notifikasi Android (`AndroidImportance.MAX`), penjadwalan lokal, pengambilan `ExponentPushToken`, serta perutean payload lintas siklus hidup aplikasi.

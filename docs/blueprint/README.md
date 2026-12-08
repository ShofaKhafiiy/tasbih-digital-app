# Blueprint Kode Contextless — Tasbih Digital App

Direktori ini berisi template struktur kode yang agnostik terhadap domain (*contextless*) dan dipetakan **1-ke-1** terhadap setiap direktori sumber atau lapisan arsitektur pada proyek. Tujuannya adalah memastikan seluruh kontributor dan AI agent menghasilkan kode dengan pola atomik yang seragam.

> **Korelasi Lintas Dokumen Langsung:** Batas ketergantungan antar-lapisan dan standar kode atomik diatur di [`../ARCHITECTURE.md`](../ARCHITECTURE.md).

---

## Pemetaan 1-ke-1 Direktori Sumber ke Blueprint

| Direktori Sumber | File Blueprint | Fokus Pola |
| :--- | :--- | :--- |
| `src/app/` | [`./app.md`](./app.md) | Layar Expo Router, layout navigator, konsumsi hook/context, dan proteksi rute |
| `src/components/` | [`./components.md`](./components.md) | Komponen UI presentasional berbasis props dan `useAppStyles()` |
| `src/hooks/` | [`./hooks.md`](./hooks.md) | Custom hook state/efek, pembersihan subscription, dan guard navigasi |
| `src/context/` | [`./context.md`](./context.md) | Provider state global, rehidrasi sesi/data, dan sinkronisasi listener |
| `src/services/` | [`./services.md`](./services.md) | Adaptor I/O eksternal (API, storage terenkripsi, database cloud, perangkat/notifikasi) |
| `src/utils/` | [`./utils.md`](./utils.md) | Fungsi murni deterministik, validasi input, dan kalkulasi domain |
| `src/types/` | [`./types.md`](./types.md) | Kontrak interface, union type, DTO, dan barrel file `index.ts` |
| `src/data/` | [`./data.md`](./data.md) | Dataset statis bertipe eksplisit (`readonly`) |
| `src/constants/` | [`./constants.md`](./constants.md) | Token desain (`as const`) dan konfigurasi terpusat (`config.ts`) |
| `src/styles/` | [`./styles.md`](./styles.md) | StyleSheet modular berbasis tema per fitur dan agregasi `components.ts` |

---

## Prosedur Penggunaan untuk AI Agent

1. Identifikasi direktori sumber atau lapisan arsitektur tempat file akan dibuat atau diubah.
2. Buka file blueprint yang sesuai dari tabel pemetaan di atas.
3. Terapkan struktur header JSDoc, urutan impor, definisi tipe eksplisit, penanganan error, dan batas ketergantungan pada blueprint tersebut dengan mengganti nama entitas generik menggunakan entitas domain proyek yang aktif.

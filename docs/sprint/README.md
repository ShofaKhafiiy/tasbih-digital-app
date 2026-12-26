# Indeks Eksekusi Sprint dan Iterasi (`sprint/`) — Tasbih Digital App

Direktori ini mengelola rencana eksekusi dinamis per modul praktikum yang diturunkan dari sumber milestone statis proyek di [`../milestone/`](../milestone/).

> **Korelasi Lintas Dokumen Langsung:** Sumber milestone statis *read-only* dikelola di [`../milestone/`](../milestone/).

---

## Status dan Indeks Modul

| Modul | Status | Dokumen Sprint | Pembagian Tugas (2 Anggota) | Ringkasan Fokus |
| :--- | :--- | :--- | :--- | :--- |
| **Modul 1–3** | `[x]` Selesai | *(Sudah terintegrasi di codebase)* | — | Sintaks & UI dasar, state/hooks, navigasi Expo Router, pemrograman asinkron, dan integrasi API jadwal salat |
| **Modul 4** | `[x]` Selesai | [`./sprint-modul-4.md`](./sprint-modul-4.md) | [`./pembagian-modul-4.md`](./pembagian-modul-4.md) | Autentikasi Supabase, `expo-secure-store`, `AuthContext` real-time, form login/register, dan *Route Protection Guard* |
| **Modul 5** | `[x]` Selesai | [`./sprint-modul-5.md`](./sprint-modul-5.md) | [`./pembagian-modul-5.md`](./pembagian-modul-5.md) | Tugas Pekan Demo: `expo-location` + `expo-sensors` (`Magnetometer` Kompas Kiblat) & PDF alur logika 5–10 halaman |
| **Modul 6** | `[x]` Selesai | [`./sprint-modul-6.md`](./sprint-modul-6.md) | [`./pembagian-modul-6.md`](./pembagian-modul-6.md) | Notifikasi lokal terjadwal, pendaftaran `ExponentPushToken`, siklus hidup notifikasi, dan *deep linking* |
| **UAP** | `[ ]` **AKTIF** | [`./sprint-uap.md`](./sprint-uap.md) | — | Penyempurnaan relevansi fitur Modul 1–6 (Pengingat Ibadah, Cloud Sync Supabase, Jadwal Salat GPS, rute terhubung, ikon kustom) & build Standalone APK |

---

## Hierarki Tiga Tingkat

1. **Tingkat 1 — Milestone Statis ([`../milestone/`](../milestone/)):** Sumber otoritatif *read-only* berisi modul praktikum, cakupan materi, dan kriteria penilaian proyek.
2. **Tingkat 2 — Rencana Sprint (`sprint-modul-<N>.md`):** Menerjemahkan target milestone statis menjadi cakupan sprint, peta file target per lapisan, langkah eksekusi terurut, dan kriteria verifikasi.
3. **Tingkat 3 — Pembagian Tugas Anggota (`pembagian-modul-<N>.md`):** Memecah rencana sprint menjadi sub-sprint paralel untuk tim 2 orang (**Anggota A** dan **Anggota B**) dengan kepemilikan file eksklusif guna menjamin nol konflik merge (*zero merge conflict*) serta daftar verifikasi pemahaman bersama sebelum integrasi.

---

## Prosedur Operasional untuk AI Agent

1. **Identifikasi Iterasi Aktif:** Periksa tabel status di atas untuk menemukan baris bertanda **`[ ] AKTIF`**.
2. **Baca Dokumen Sprint Aktif:** Baca `sprint-modul-<N>.md` dan `pembagian-modul-<N>.md` yang aktif sebelum merencanakan implementasi.
3. **Konfirmasi Peran Anggota dan Batas Kepemilikan:** Pastikan peran anggota (**Anggota A** atau **Anggota B**) bersama pengguna sebelum mengeksekusi pekerjaan dan batasi perubahan secara ketat pada file yang menjadi kepemilikan eksklusif peran tersebut.
4. **Perbarui Status:** Setelah seluruh target diverifikasi dan lolos gerbang verifikasi proyek, perbarui checklist pada dokumen sprint aktif serta ubah status modul pada tabel indeks di atas menjadi `[x] Selesai`.

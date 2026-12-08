# Indeks Spesifikasi dan Kontrak (`specs/`) — Tasbih Digital App

Direktori ini menyimpan seluruh kontrak teknis dan spesifikasi aktif yang bersifat mandiri (*self-contained*) sebagai acuan implementasi sistem.

> **Korelasi Lintas Dokumen Langsung:** Standar tata kelola dan batas lapisan didefinisikan di [`../ARCHITECTURE.md`](../ARCHITECTURE.md), sedangkan kontrak antarmuka, skema data, validasi, serta pemetaan error dipusatkan di direktori ini.

---

## Dokumen Spesifikasi Aktif

| Dokumen | Status | Cakupan |
| :--- | :--- | :--- |
| [`./technical-contract.md`](./technical-contract.md) | Aktif | Kontrak UI & navigasi Expo Router, pemrograman asinkron & REST API, autentikasi & cloud CRUD Supabase, akses perangkat native, serta notifikasi lokal & push jarak jauh |

---

## Aturan Tata Kelola dan Pengarsipan

1. **Penambahan Dokumen Spesifikasi:** Dokumen spesifikasi tambahan hanya dibuat apabila proyek memerlukan kontrak domain atau cakupan fungsional terpisah secara eksplisit.
2. **Pembaruan Terkendali:** Perbarui dokumen kontrak terkait di direktori ini sebelum mengubah skema data, antarmuka layanan, aturan validasi, atau pemetaan error agar dokumentasi dan implementasi tetap selaras.
3. **Pengarsipan (`_archived/`):** Pindahkan dokumen spesifikasi yang sudah usang atau digantikan ke [`./_archived/README.md`](./_archived/README.md) agar AI agent tidak memperlakukannya sebagai kebutuhan aktif.

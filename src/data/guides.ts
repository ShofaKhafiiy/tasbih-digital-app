/**
 * @file Data statis artikel panduan penggunaan aplikasi.
 * @layer Data
 */

import type { Guide } from "@/types/guide";

/** Daftar topik panduan yang ditampilkan pada indeks dan detail panduan. */
export const GUIDES: readonly Guide[] = [
  {
    slug: "memulai",
    title: "Memulai Tasbih",
    body: "Ketuk cincin untuk menghitung. Setiap ketukan menambah hitungan dan bisa dibatalkan lewat tombol undo.",
  },
  {
    slug: "target",
    title: "Mengatur Target",
    body: "Buka pengaturan target untuk menentukan jumlah hitungan per putaran. Target bisa diubah kapan saja.",
  },
  {
    slug: "riwayat",
    title: "Melihat Riwayat & Cloud Sync",
    body: "Buka tab Riwayat untuk melihat sesi yang sudah selesai. Data tersimpan lokal secara offline-first dan otomatis tersinkron ke akun Supabase Anda.",
  },
  {
    slug: "kiblat",
    title: "Arah Kiblat & Jadwal Salat",
    body: "Buka Arah Kiblat dari Beranda untuk menentukan arah Ka'bah secara real-time dengan GPS dan magnetometer. Jadwal salat di Beranda juga otomatis menyesuaikan koordinat GPS (metode Kemenag RI).",
  },
  {
    slug: "pengingat",
    title: "Pengingat Ibadah",
    body: "Buka Pengaturan > Pengingat Ibadah untuk mengaktifkan notifikasi waktu salat (H-15 menit & tepat adzan) serta jadwal dzikir pagi dan petang harian sesuai jam pilihan Anda.",
  },
] as const;

/**
 * Mencari artikel panduan berdasarkan slug URL.
 *
 * @param slug - Slug halaman panduan.
 * @returns Objek `Guide` jika ditemukan, atau `undefined`.
 */
export function getGuideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

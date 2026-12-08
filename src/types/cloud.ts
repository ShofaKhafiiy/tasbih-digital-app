/**
 * @file Kontrak tipe data domain untuk operasi CRUD cloud Supabase.
 * @layer Types
 */

/** Representasi satu baris data pada tabel `entries`. */
export interface EntryItem {
  id: string;
  user_id?: string;
  content: string;
  created_at: string;
}

/** Representasi satu baris data pada tabel `items`. */
export interface CloudItem {
  id: string;
  title: string;
  created_at: string;
}

/** Representasi satu baris data pada tabel catatan cloud. */
export interface NoteItem {
  id: string;
  content: string;
  created_at: string;
}

/** Hasil kueri daftar data cloud yang aman dikonsumsi oleh hooks dan UI. */
export interface CloudQueryResult<T> {
  data: T[];
  error: string | null;
}

/** Hasil operasi mutasi data cloud (insert/update/delete) dengan pesan error opsional. */
export interface MutationResult {
  error: string | null;
}

/** Model item ringkas untuk komponen daftar cloud yang dapat digunakan ulang. */
export interface CloudListDisplayItem {
  id: string;
  label: string;
}

/**
 * @file Kontrak tipe data item dzikir dan doa, termasuk konten buatan pengguna.
 * @layer Types
 */

/** Kategori konten yang dapat dipilih untuk sesi dzikir/doa. */
export type ContentKind = "dzikr" | "doa";

/** Item dzikir atau doa bawaan maupun buatan pengguna. */
export interface Dhikr {
  id: string;
  name: string;
  arabic: string;
  description: string;
  target: number;
  kind: ContentKind;
  source: "builtin" | "custom";
  color?: string;
  softColor?: string;
  archived?: boolean;
}

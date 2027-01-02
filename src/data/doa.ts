/**
 * @file Data statis doa bawaan (teks Arab persis) untuk dibaca dan digunakan sebagai sesi hitung.
 * @layer Data
 */

import type { Dhikr } from "@/types/dhikr";

/** Doa bawaan. Teks Arab disalin persis dari rujukan umum Hisnul Muslim/Kemenag. */
export const DOA_LIST: readonly Dhikr[] = [
  {
    id: "doa-sebelum-makan",
    name: "Doa sebelum makan",
    arabic: "بِسْمِ اللَّهِ",
    description: "Dibaca sebelum mulai makan",
    target: 1,
    kind: "doa",
    source: "builtin",
  },
  {
    id: "doa-setelah-makan",
    name: "Doa setelah makan",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ",
    description: "Syukur setelah makan",
    target: 1,
    kind: "doa",
    source: "builtin",
  },
  {
    id: "doa-sebelum-tidur",
    name: "Doa sebelum tidur",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    description: "Menyerahkan diri sebelum tidur",
    target: 1,
    kind: "doa",
    source: "builtin",
  },
  {
    id: "doa-bangun-tidur",
    name: "Doa bangun tidur",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    description: "Syukur setelah bangun tidur",
    target: 1,
    kind: "doa",
    source: "builtin",
  },
  {
    id: "doa-masuk-rumah",
    name: "Doa masuk rumah",
    arabic: "بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا",
    description: "Memohon perlindungan saat masuk rumah",
    target: 1,
    kind: "doa",
    source: "builtin",
  },
  {
    id: "doa-keluar-rumah",
    name: "Doa keluar rumah",
    arabic: "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    description: "Bertawakal saat keluar rumah",
    target: 1,
    kind: "doa",
    source: "builtin",
  },
  {
    id: "doa-masuk-masjid",
    name: "Doa masuk masjid",
    arabic: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    description: "Memohon rahmat saat masuk masjid",
    target: 1,
    kind: "doa",
    source: "builtin",
  },
] as const;

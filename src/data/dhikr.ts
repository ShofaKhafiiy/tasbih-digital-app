/**
 * @file Data statis dzikir bawaan aplikasi (target ringkas untuk sesi hitung).
 * @layer Data
 */

import type { Dhikr } from "@/types/dhikr";

/** Dzikir bawaan yang tersedia di beranda, pustaka, dan layar hitung. */
export const DHIKR_LIST: readonly Dhikr[] = [
  {
    id: "subhanallah",
    name: "Subhanallah",
    arabic: "سُبْحَانَ ٱللَّٰهِ",
    description: "Maha Suci Allah",
    target: 33,
    kind: "dzikr",
    source: "builtin",
  },
  {
    id: "alhamdulillah",
    name: "Alhamdulillah",
    arabic: "ٱلْحَمْدُ لِلَّٰهِ",
    description: "Segala puji bagi Allah",
    target: 33,
    kind: "dzikr",
    source: "builtin",
  },
  {
    id: "allahu-akbar",
    name: "Allahu Akbar",
    arabic: "ٱللَّٰهُ أَكْبَرُ",
    description: "Allah Maha Besar",
    target: 33,
    kind: "dzikr",
    source: "builtin",
  },
  {
    id: "astaghfirullah",
    name: "Astaghfirullah",
    arabic: "أَسْتَغْفِرُ ٱللَّٰهَ",
    description: "Aku memohon ampun",
    target: 100,
    kind: "dzikr",
    source: "builtin",
  },
  {
    id: "la-ilaha-illallah",
    name: "La ilaha illallah",
    arabic: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ",
    description: "Tiada tuhan selain Allah",
    target: 100,
    kind: "dzikr",
    source: "builtin",
  },
  {
    id: "subhanallahi-wabihamdih",
    name: "Subhanallahi wa bihamdih",
    arabic: "سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ",
    description: "Maha Suci Allah dan segala puji bagi-Nya",
    target: 100,
    kind: "dzikr",
    source: "builtin",
  },
  {
    id: "hauqalah",
    name: "Hauqalah",
    arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ",
    description: "Tiada daya dan upaya kecuali dengan pertolongan Allah",
    target: 33,
    kind: "dzikr",
    source: "builtin",
  },
  {
    id: "shalawat",
    name: "Shalawat",
    arabic: "ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ",
    description: "Shalawat kepada Nabi Muhammad",
    target: 100,
    kind: "dzikr",
    source: "builtin",
  },
] as const;

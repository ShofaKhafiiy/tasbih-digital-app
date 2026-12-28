/**
 * @file Rute lama penghitungan yang meneruskan pilihan dzikir dan target ke tab Tasbih Untai.
 * @layer App / Screens
 */

import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import { useActiveSession } from "@/context/ActiveSessionContext";
import { isValidTarget } from "@/utils/dhikr";

/** Penghitungan kini terpusat di tab Tasbih; rute lama tetap didukung via redirect. */
export default function Counting() {
  const { id, target } = useLocalSearchParams<{ id?: string; target?: string }>();
  const { selectDhikr, setTarget } = useActiveSession();

  useEffect(() => {
    if (id) selectDhikr(id);
    if (isValidTarget(Number(target))) setTarget(Number(target));
    router.replace("/");
  }, [id, target, selectDhikr, setTarget]);

  return null;
}

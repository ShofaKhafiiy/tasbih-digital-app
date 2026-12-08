# Blueprint: Layer Custom Hooks (`src/hooks/`)

> **Aturan Kunci:** Nama file wajib berawalan `use...ts`, mengelola state lokal/efek atau guard navigasi, melakukan pembersihan listener/timer pada *cleanup* `useEffect`, serta mendelegasikan I/O ke `src/services/`.

```ts
/**
 * @file Custom hook untuk mengambil dan mengelola daftar entitas secara reaktif.
 * @layer Hooks
 */

import { useCallback, useEffect, useState } from "react";
import { fetchEntityList, subscribeEntityChanges } from "@/services/entityService";
import type { EntityItem } from "@/types";

/**
 * Nilai kembalian hook useEntityList.
 */
export interface UseEntityListResult {
  items: EntityItem[];
  isLoading: boolean;
  errorMessage: string | null;
  refresh: () => Promise<void>;
}

/**
 * Mengelola pengambilan data entitas dan berlangganan pembaruan dengan cleanup otomatis.
 * @returns State daftar entitas, status pemuatan, error, dan fungsi muat ulang.
 */
export function useEntityList(): UseEntityListResult {
  const [items, setItems] = useState<EntityItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setErrorMessage(null);
    const result = await fetchEntityList();
    if (!result.success) {
      setErrorMessage(result.message);
      setIsLoading(false);
      return;
    }
    setItems(result.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const unsubscribe = subscribeEntityChanges(() => {
      void refresh();
    });
    return () => {
      unsubscribe();
    };
  }, [refresh]);

  return { items, isLoading, errorMessage, refresh };
}
```

## Checklist Kepatuhan Layer

- [ ] Nama berkas dan fungsi hook mengikuti konvensi `use<Nama>.ts`.
- [ ] Seluruh subscription, listener, atau timer dibersihkan pada fungsi *cleanup* `useEffect`.
- [ ] Tipe nilai balik hook dideklarasikan secara eksplisit.

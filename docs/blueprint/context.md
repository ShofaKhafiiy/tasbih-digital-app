# Blueprint: Layer Global Context (`src/context/`)

> **Aturan Kunci:** Nama file wajib berpola `<Domain>Context.tsx`, mengelola state global dan siklus hidup rehidrasi/subscription melalui `src/services/`, serta melempar error eksplisit bila hook konsumen dipanggil di luar Provider.

```tsx
/**
 * @file Context global untuk mengelola status dan siklus hidup entitas utama.
 * @layer Context
 */

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getInitialEntityState, subscribeEntityUpdates } from "@/services/entityService";
import type { EntitySummary } from "@/types";

/**
 * Kontrak nilai yang disediakan oleh EntityContext.
 */
export interface EntityContextValue {
  currentEntity: EntitySummary | null;
  isLoading: boolean;
  setCurrentEntity: (next: EntitySummary | null) => void;
}

const EntityContext = createContext<EntityContextValue | undefined>(undefined);

/**
 * Penyedia state global EntityContext beserta rehidrasi awal dan subscription.
 * @param props Komponen anak yang dibungkus oleh provider.
 * @returns Elemen Context Provider.
 */
export function EntityProvider({ children }: { children: ReactNode }) {
  const [currentEntity, setCurrentEntity] = useState<EntitySummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const hydrate = async (): Promise<void> => {
      try {
        const initial = await getInitialEntityState();
        if (isMounted) setCurrentEntity(initial);
      } catch (error) {
        console.error("[EntityContext.hydrate]", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    void hydrate();
    const unsubscribe = subscribeEntityUpdates((updated) => {
      setCurrentEntity(updated);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const value = useMemo<EntityContextValue>(
    () => ({ currentEntity, isLoading, setCurrentEntity }),
    [currentEntity, isLoading]
  );

  return <EntityContext.Provider value={value}>{children}</EntityContext.Provider>;
}

/**
 * Mengakses state global dari EntityContext secara aman.
 * @returns Nilai EntityContextValue yang aktif.
 * @throws Error jika dipanggil di luar EntityProvider.
 */
export function useEntityContext(): EntityContextValue {
  const ctx = useContext(EntityContext);
  if (!ctx) {
    throw new Error("useEntityContext harus digunakan di dalam EntityProvider.");
  }
  return ctx;
}
```

## Checklist Kepatuhan Layer

- [ ] Nilai konteks dimemoisasi dengan `useMemo` untuk menghindari *re-render* yang tidak perlu.
- [ ] Hook konsumen memvalidasi keberadaan konteks dan melempar error jelas jika di luar Provider.
- [ ] Listener dan status mount dibersihkan saat komponen Provider dilepas.

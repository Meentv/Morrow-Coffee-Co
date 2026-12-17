import { useEffect } from "react";

import { CART_STORAGE_KEY } from "@/lib/constants";
import { sanitiseLines, useCartStore } from "../store/cart.store";

export function useCartSync(): void {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;

      if (event.newValue === null) {
        useCartStore.getState().replaceAll([], Date.now());
        return;
      }

      try {
        const parsed = JSON.parse(event.newValue) as {
          state?: { lines?: unknown; updatedAt?: number };
          lines?: unknown;
          updatedAt?: number;
        };

        const payload = parsed.state ?? parsed;
        const lines = sanitiseLines(payload.lines);
        const updatedAt = typeof payload.updatedAt === "number" ? payload.updatedAt : Date.now();

        useCartStore.getState().replaceAll(lines, updatedAt);
      } catch {}
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

import { useMemo } from "react";

import { useCartStore, selectLines, selectItemCount, computeTotals } from "../store/cart.store";
import type { CartLine, CartTotals } from "@/features/menu/types";

type CartApi = {
  lines: CartLine[];
  totals: CartTotals;
  addItem: ReturnType<typeof useCartStore.getState>["addItem"];
  removeItem: ReturnType<typeof useCartStore.getState>["removeItem"];
  increment: ReturnType<typeof useCartStore.getState>["increment"];
  decrement: ReturnType<typeof useCartStore.getState>["decrement"];
  clear: ReturnType<typeof useCartStore.getState>["clear"];
};

export function useCart(): CartApi {
  const lines = useCartStore(selectLines);

  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const increment = useCartStore((state) => state.increment);
  const decrement = useCartStore((state) => state.decrement);
  const clear = useCartStore((state) => state.clear);

  const totals = useMemo(() => computeTotals(lines), [lines]);

  return { lines, totals, addItem, removeItem, increment, decrement, clear };
}

export function useCartCount(): number {
  return useCartStore(selectItemCount);
}

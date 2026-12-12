import { create } from "zustand";

/**
 * Smart Search open state.
 *
 * A store rather than context because the trigger lives in the header (and the
 * mobile nav) while the dialog itself is mounted once at the layout root —
 * both sides already consume Zustand stores, and this keeps the hotkey, the
 * buttons and the panel on the same source of truth without prop-drilling
 * through the router.
 */
type SearchState = {
  open: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
};

export const useSearchStore = create<SearchState>((set) => ({
  open: false,
  openSearch: () => set({ open: true }),
  closeSearch: () => set({ open: false }),
  toggleSearch: () => set((state) => ({ open: !state.open })),
}));

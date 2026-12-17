import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { useSearchStore } from "./search.store";
import { defaultSuggestions, searchIndex, type SearchEntry } from "./searchIndex";
import { cn } from "@/lib/utils";

export function SearchDialog() {
  const open = useSearchStore((state) => state.open);
  const close = useSearchStore((state) => state.closeSearch);
  const toggle = useSearchStore((state) => state.toggleSearch);

  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (document.body.style.overflow === "hidden") return;
        toggle();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  useEffect(() => {
    close();
  }, [location.pathname, close]);

  useEffect(() => {
    if (!open) return;

    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const input = panel?.querySelector<HTMLInputElement>("#smart-search-input");
    input?.focus({ preventScroll: true });

    return () => {
      openerRef.current?.focus({ preventScroll: true });
      openerRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button, input, [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="search-overlay"
          className="fixed inset-0 z-[160] flex items-start justify-center px-4 pt-[12vh]"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <button
            type="button"
            aria-label="Close search"
            onClick={close}
            className="absolute inset-0 cursor-default bg-espresso/50 backdrop-blur-[3px]"
          />

          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search Morrow"
            className="relative w-full max-w-[640px] overflow-hidden rounded-card-lg border border-line bg-white shadow-[0_30px_80px_rgba(23,17,14,0.35)]"
          >
            <SearchPanel onNavigate={close} />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function SearchResult({
  entry,
  query,
  onNavigate,
}: {
  entry: SearchEntry;
  query: string;
  onNavigate: () => void;
}) {
  return (
    <Link
      to={entry.to}
      data-search-result
      onClick={onNavigate}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const list = event.currentTarget.closest("ul");
          const links = Array.from(
            list?.querySelectorAll<HTMLElement>("[data-search-result]") ?? [],
          );
          const index = links.indexOf(event.currentTarget);
          const target = event.key === "ArrowDown" ? links[index + 1] : links[index - 1];
          if (target) {
            target.focus();
          } else {
            document.getElementById("smart-search-input")?.focus();
          }
        } else if (event.key === "Escape") {
          event.preventDefault();
          onNavigate();
        }
      }}
      className="flex items-center gap-3.5 rounded-tile px-3.5 py-3 transition-colors hover:bg-cream-2 focus-visible:bg-cream-2 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus"
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-bold uppercase",
          entry.kind === "concept"
            ? "border border-dashed border-gold bg-ivory text-gold-ink"
            : entry.kind === "menu"
              ? "bg-cream-2 text-espresso"
              : entry.kind === "coffee"
                ? "bg-espresso text-cream"
                : entry.kind === "journal"
                  ? "bg-gold/25 text-espresso"
                  : "border border-line text-muted-strong",
        )}
      >
        {entry.kind === "menu"
          ? "M"
          : entry.kind === "concept"
            ? "?"
            : entry.kind === "coffee"
              ? "B"
              : entry.kind === "journal"
                ? "J"
                : "·"}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold tracking-[-0.01em]">
          {entry.title}
        </span>
        <span className="block truncate text-[12px] text-muted-strong">{entry.subtitle}</span>
      </span>

      {query.trim() && entry.title.toLowerCase().includes(query.trim().toLowerCase()) ? (
        <span aria-hidden="true" className="shrink-0 text-[12px] text-muted-strong">
          ↵
        </span>
      ) : null}
    </Link>
  );
}

function SearchPanel({ onNavigate }: { onNavigate: () => void }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => searchIndex(query), [query]);
  const suggestions = useMemo(() => (query.trim() ? [] : defaultSuggestions()), [query]);
  const shown = query.trim() ? results : suggestions;

  return (
    <>
      <div className="flex items-center gap-3 border-b border-line px-5">
        <span aria-hidden="true" className="text-[17px] text-muted-strong">
          ⌕
        </span>
        <label htmlFor="smart-search-input" className="sr-only">
          Search the menu, coffee, journal and pages
        </label>
        <input
          id="smart-search-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search latte, croissant, journal…"
          autoComplete="off"
          spellCheck={false}
          className="h-[58px] w-full bg-transparent text-[16px] text-espresso outline-none placeholder:text-muted-strong"
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              const first = document.querySelector<HTMLAnchorElement>("[data-search-result]");
              first?.focus();
            } else if (event.key === "Escape") {
              event.preventDefault();
              onNavigate();
            }
          }}
        />
        <button
          type="button"
          onClick={onNavigate}
          className="shrink-0 rounded-md border border-line px-2 py-1 text-[10.5px] font-semibold tracking-wide text-muted-strong transition-colors hover:border-espresso/30"
        >
          ESC
        </button>
      </div>

      <p aria-live="polite" className="sr-only">
        {query.trim()
          ? `${results.length} result${results.length === 1 ? "" : "s"}`
          : "Suggestions shown"}
      </p>

      <ul className="max-h-[52vh] overflow-y-auto p-2">
        {shown.map((entry) => (
          <li key={entry.id}>
            <SearchResult entry={entry} query={query} onNavigate={onNavigate} />
          </li>
        ))}

        {query.trim() && results.length === 0 ? (
          <li className="px-4 py-8 text-center">
            <p className="text-[15px] font-semibold">Nothing matched “{query.trim()}”.</p>
            <p className="mt-1.5 text-[13px] text-muted-strong">
              Try “latte”, “croissant”, “beans” or “journal”.
            </p>
          </li>
        ) : null}
      </ul>

      <div className="flex items-center justify-between border-t border-line bg-cream-2/60 px-5 py-2.5 text-[11px] font-semibold tracking-wide text-muted-strong">
        <span aria-hidden="true">↑ ↓ to navigate · ⏎ to open</span>
        <span className="hidden min-[480px]:inline">Smart Search · nothing leaves your device</span>
      </div>
    </>
  );
}

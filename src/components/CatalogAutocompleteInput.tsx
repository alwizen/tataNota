"use client";

import { useMemo, useState } from "react";
import { Package } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { CatalogItem } from "@/types";

interface CatalogAutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelectSuggestion: (item: CatalogItem) => void;
  suggestions: CatalogItem[];
  placeholder?: string;
  className?: string;
}

export function CatalogAutocompleteInput({
  value,
  onChange,
  onSelectSuggestion,
  suggestions,
  placeholder = "NAMA BARANG / JASA",
  className = "",
}: CatalogAutocompleteInputProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (suggestions.length === 0) return [];

    if (!q) {
      return suggestions.slice(0, 6);
    }

    const prefixMatches: CatalogItem[] = [];
    const containsMatches: CatalogItem[] = [];

    for (const item of suggestions) {
      const lower = item.name.toLowerCase();
      if (lower.startsWith(q)) {
        prefixMatches.push(item);
      } else if (lower.includes(q)) {
        containsMatches.push(item);
      }
    }

    return [...prefixMatches, ...containsMatches].slice(0, 8);
  }, [value, suggestions]);

  const showDropdown = open && filtered.length > 0;

  const handleSelect = (item: CatalogItem) => {
    onSelectSuggestion(item);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? filtered.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0 && filtered[activeIndex]) {
      e.preventDefault();
      handleSelect(filtered[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        required
        autoComplete="off"
        value={value}
        onFocus={() => {
          setOpen(true);
          setActiveIndex(-1);
        }}
        onBlur={() => {
          setOpen(false);
          setActiveIndex(-1);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={className}
      />

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xl shadow-slate-900/15 dark:border-slate-700 dark:bg-slate-900 custom-scrollbar">
          <div className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <Package className="h-3 w-3 text-pink-500" />
            Saran dari Katalog (atau ketik manual)
          </div>
          {filtered.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(item);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                  isHighlighted
                    ? "bg-pink-50 text-pink-900 dark:bg-pink-500/15 dark:text-pink-100"
                    : "text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate font-semibold">{item.name}</span>
                  {!item.clientId && (
                    <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      Global
                    </span>
                  )}
                </div>
                <span className="shrink-0 font-bold text-pink-600 tabular-nums dark:text-pink-400">
                  {formatCurrency(Number(item.defaultPrice || 0))}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

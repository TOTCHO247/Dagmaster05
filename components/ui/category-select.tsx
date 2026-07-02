"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

interface CategorySelectProps {
  categories: Category[];
  value: string;
  onChange: (val: string) => void;
  error?: string;
  placeholder?: string;
}

const ICON_MAP: Record<string, string> = {
  Wrench: "🔧", Zap: "⚡", Droplets: "💧", Package: "📦", Settings: "⚙️",
  Wind: "❄️", Camera: "📷", Wifi: "📶", Users: "👥", Truck: "🚛",
  Sparkles: "✨", DoorOpen: "🚪", Flame: "🔥", Building: "🏗️", PaintBucket: "🎨",
  Lock: "🔒", Phone: "📱", Monitor: "🖥️", Scissors: "✂️", Hammer: "🔨",
};

export function CategorySelect({ categories, value, onChange, error, placeholder = "Выберите категорию" }: CategorySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = categories.find((c) => c.id === value);

  const filtered = search.trim()
    ? categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    : categories;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 50);
  }, [open]);

  const select = (cat: Category) => {
    onChange(cat.id);
    setOpen(false);
    setSearch("");
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-11 w-full items-center justify-between rounded-xl border bg-white px-4 py-2.5 text-sm transition-colors text-left",
          open ? "border-emerald-500" : "border-slate-200 hover:border-slate-300",
          error && "border-red-400",
        )}
      >
        {selected ? (
          <span className="flex items-center gap-2.5">
            <span className="text-base leading-none">{ICON_MAP[selected.icon] ?? "🔧"}</span>
            <span className="font-medium text-slate-900">{selected.name}</span>
          </span>
        ) : (
          <span className="text-slate-400">{placeholder}</span>
        )}
        <ChevronDown className={cn("h-4 w-4 text-slate-400 transition-transform shrink-0", open && "rotate-180")} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
          {/* Search */}
          <div className="px-3 pt-3 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2">
              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск услуги..."
                className="flex-1 text-sm bg-transparent outline-none text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* List */}
          <ul className="max-h-56 overflow-y-auto py-1.5">
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-slate-400 text-center">Ничего не найдено</li>
            )}
            {filtered.map((cat) => {
              const isSelected = cat.id === value;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => select(cat)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors text-left",
                      isSelected
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <span className={cn("h-7 w-7 rounded-lg flex items-center justify-center text-base shrink-0", cat.color ?? "bg-slate-100")}>
                      {ICON_MAP[cat.icon] ?? "🔧"}
                    </span>
                    <span className="flex-1 font-medium">{cat.name}</span>
                    {isSelected && <Check className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

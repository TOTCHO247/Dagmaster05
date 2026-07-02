"use client";

import { useState, useRef, useEffect } from "react";
import { MapPin, ChevronDown, X } from "lucide-react";
import { CITIES } from "@/data/mock-data";
import { cn } from "@/lib/utils";

interface CityComboboxProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  error?: string;
  className?: string;
  inline?: boolean; // внутри Hero — без своей рамки
}

export function CityCombobox({ value, onChange, placeholder = "Введите или выберите город", error, className, inline }: CityComboboxProps) {
  const [query, setQuery] = useState(value ?? "");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setQuery(value ?? ""); }, [value]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = query.trim().length >= 1
    ? CITIES.filter((c) => c.toLowerCase().includes(query.toLowerCase())).slice(0, 12)
    : [];

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setQuery(v);
    onChange(v);
    setOpen(true);
  };

  const select = (city: string) => {
    setQuery(city);
    onChange(city);
    setOpen(false);
  };

  const clear = () => {
    setQuery("");
    onChange("");
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className={cn(
        "flex items-center gap-2 transition-colors",
        !inline && "border rounded-xl bg-white px-3 py-2.5",
        !inline && (error ? "border-red-300" : "border-slate-200 focus-within:border-emerald-500"),
      )}>
        <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={handleInput}
          onFocus={() => { if (query.length >= 1) setOpen(true); }}
          placeholder={placeholder}
          autoComplete="off"
          className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
        />
        {query ? (
          <button type="button" onClick={clear} className="text-slate-300 hover:text-slate-500 shrink-0">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-300 shrink-0" />
        )}
      </div>

      {open && filtered.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-y-auto max-h-52 py-1.5">
          {filtered.map((city) => (
            <li key={city}>
              <button
                type="button"
                onClick={() => select(city)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors",
                  city === value
                    ? "bg-emerald-50 text-emerald-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                )}
              >
                <MapPin className={cn("h-3.5 w-3.5 shrink-0", city === value ? "text-emerald-500" : "text-slate-300")} />
                {city}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

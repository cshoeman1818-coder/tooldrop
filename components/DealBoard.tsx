"use client";

import { useEffect, useMemo, useState } from "react";
import { DealCard } from "@/components/DealCard";
import {
  CATEGORIES,
  DEAL_TYPE_LABELS,
  DEAL_TYPES,
  SORT_OPTIONS,
  type Deal,
  type SortOption,
} from "@/lib/types";

type DealBoardProps = {
  deals: Deal[];
};

export function DealBoard({ deals }: DealBoardProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [brand, setBrand] = useState("All");
  const [retailer, setRetailer] = useState("All");
  const [dealType, setDealType] = useState("All");
  const [sort, setSort] = useState<SortOption>("Biggest Discount");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const brands = useMemo(
    () => ["All", ...Array.from(new Set(deals.map((deal) => deal.brand))).sort()],
    [deals],
  );
  const retailers = useMemo(
    () => [
      "All",
      ...Array.from(new Set(deals.map((deal) => deal.retailer))).sort(),
    ],
    [deals],
  );

  const extraFilterCount = [brand, retailer, dealType].filter(
    (value) => value !== "All",
  ).length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const next = deals.filter((deal) => {
      if (category !== "All" && deal.category !== category) return false;
      if (brand !== "All" && deal.brand !== brand) return false;
      if (retailer !== "All" && deal.retailer !== retailer) return false;
      if (dealType !== "All" && deal.deal_type !== dealType) return false;
      if (!needle) return true;
      const haystack = [
        deal.title,
        deal.brand,
        deal.retailer,
        deal.category,
        deal.summary,
        deal.deal_type,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });

    next.sort((a, b) => {
      if (sort === "Lowest Price") return a.sale_price - b.sale_price;
      if (sort === "Newest") {
        return (b.verified_at ?? "").localeCompare(a.verified_at ?? "") || b.id - a.id;
      }
      const discountA = a.discount_pct ?? -1;
      const discountB = b.discount_pct ?? -1;
      if (discountB !== discountA) return discountB - discountA;
      return a.sale_price - b.sale_price;
    });

    return next;
  }, [brand, category, dealType, deals, query, retailer, sort]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || filtered.length > 0) return;
    const handle = window.setTimeout(() => {
      void fetch("/api/searches/zero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      }).catch(() => undefined);
    }, 400);
    return () => window.clearTimeout(handle);
  }, [filtered.length, query]);

  return (
    <div className="space-y-3">
      <div>
        <label className="sr-only" htmlFor="deal-search">
          Search deals
        </label>
        <input
          id="deal-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search tools, brands, or retailers"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base outline-none ring-amber-500 focus:ring-2"
        />
      </div>

      <FilterRow
        label="Category"
        options={[...CATEGORIES]}
        value={category}
        onChange={(value) => setCategory(value as (typeof CATEGORIES)[number])}
      />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((open) => !open)}
          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-amber-400"
        >
          {filtersOpen ? "Hide filters" : "Filters"}
          {extraFilterCount > 0 ? ` (${extraFilterCount})` : ""}
        </button>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 outline-none ring-amber-500 focus:ring-2"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filtersOpen ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
          <FilterRow label="Brand" options={brands} value={brand} onChange={setBrand} />
          <FilterRow
            label="Retailer"
            options={retailers}
            value={retailer}
            onChange={setRetailer}
          />
          <FilterRow
            label="Deal Type"
            options={["All", ...DEAL_TYPES]}
            labels={{ All: "All", ...DEAL_TYPE_LABELS }}
            value={dealType}
            onChange={setDealType}
          />
        </div>
      ) : null}

      <p className="text-sm text-slate-600">
        {filtered.length} verified deal{filtered.length === 1 ? "" : "s"}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          No deals match that search. Try another brand, retailer, or keyword.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterRow({
  label,
  options,
  value,
  onChange,
  labels,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  labels?: Record<string, string>;
}) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {options.map((option) => {
          const active = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${
                active
                  ? "bg-[#111827] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-amber-400"
              }`}
            >
              {labels?.[option] ?? option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

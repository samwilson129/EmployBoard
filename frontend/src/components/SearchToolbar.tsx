import { ArrowRight, Search, SlidersHorizontal, X } from "lucide-react";

import type { JobSort } from "../types";
import { cn } from "../lib/format";

interface SearchToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  sort: JobSort;
  onSortChange: (value: JobSort) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
  onSubmit?: () => void;
  examples?: string[];
  onExampleSelect?: (value: string) => void;
  hero?: boolean;
}

export function SearchToolbar({
  search,
  onSearchChange,
  sort,
  onSortChange,
  activeFilterCount,
  onOpenFilters,
  onSubmit,
  examples,
  onExampleSelect,
  hero = false,
}: SearchToolbarProps) {
  const filterButton = (
    <button
      type="button"
      onClick={onOpenFilters}
      className={cn(
        "focus-ring inline-flex items-center justify-center gap-2 rounded-[3px] border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-slate-700 transition hover:border-cobalt hover:text-cobalt lg:hidden",
        hero && "flex-1 sm:flex-none",
      )}
    >
      <SlidersHorizontal className="h-4 w-4" aria-hidden />
      Filters
      {activeFilterCount > 0 && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[2px] bg-cobalt px-1.5 text-[11px] font-bold text-white">
          {activeFilterCount}
        </span>
      )}
    </button>
  );

  const sortControl = (
    <>
      <label htmlFor="sort" className="sr-only">
        Sort by
      </label>
      <select
        id="sort"
        value={sort}
        onChange={(event) => onSortChange(event.target.value as JobSort)}
        className={cn("field-select", hero ? "flex-1 sm:w-40 sm:flex-none" : "sm:w-44")}
      >
        <option value="posted_desc">Newest first</option>
        <option value="updated_desc">Recently updated</option>
        <option value="company_asc">Company A-Z</option>
      </select>
    </>
  );

  const searchField = (
    <div
      className={cn(
        "relative border bg-white transition focus-within:border-cobalt focus-within:ring-4 focus-within:ring-cobalt/10",
        hero
          ? "flex-1 rounded-[3px] border-ink/20 shadow-[0_12px_30px_rgba(24,36,43,0.08)]"
          : "flex-1 rounded-[3px] border-slate-300",
      )}
    >
      <Search
        className={cn(
          "pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2",
          hero ? "text-cobalt" : "text-slate-400",
        )}
        aria-hidden
      />
      <input
        type="search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit?.();
          }
        }}
        placeholder="Search roles, teams, or places"
        className={cn(
          "w-full border-0 bg-transparent text-ink outline-none placeholder:text-slate-400 focus:ring-0",
          hero ? "px-12 py-5 pr-16 text-base sm:text-lg" : "px-10 py-2.5 pr-10 text-sm",
        )}
        aria-label="Search jobs"
        autoComplete="off"
      />
      {search && (
        <button
          type="button"
          onClick={() => onSearchChange("")}
          className="focus-ring absolute right-12 top-1/2 -translate-y-1/2 rounded-[2px] p-1 text-slate-400 transition hover:text-ink"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      {hero && (
        <button
          type="button"
          onClick={onSubmit}
          aria-label="Search jobs"
          className="focus-ring absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[2px] bg-cobalt text-white transition hover:bg-ink"
        >
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );

  if (hero) {
    return (
      <div className="space-y-3">
        {searchField}
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500">
            {examples && examples.length > 0 && (
              <>
                <span className="font-bold uppercase tracking-[0.14em] text-slate-400">
                  Try
                </span>
                {examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => onExampleSelect?.(example)}
                    className="focus-ring border-b border-slate-400/50 pb-0.5 text-left transition hover:border-cobalt hover:text-cobalt"
                  >
                    {example}
                  </button>
                ))}
              </>
            )}
          </div>
          <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
            {filterButton}
            {sortControl}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {searchField}
      <div className="flex items-center gap-2">
        {filterButton}
        {sortControl}
      </div>
    </div>
  );
}

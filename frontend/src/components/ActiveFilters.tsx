import { X } from "lucide-react";

import { activeFilterChips } from "../lib/filters";
import type { CompanyOut, JobFilters } from "../types";

interface ActiveFiltersProps {
  filters: JobFilters;
  companies: CompanyOut[];
  onRemove: (key: keyof JobFilters) => void;
  onReset: () => void;
}

export function ActiveFilters({ filters, companies, onRemove, onReset }: ActiveFiltersProps) {
  const chips = activeFilterChips(filters, companies);
  if (chips.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <span key={chip.key} className="filter-chip">
          <span className="max-w-[220px] truncate">{chip.label}</span>
          <button
            type="button"
            onClick={() => onRemove(chip.key)}
            className="focus-ring rounded-[2px] p-0.5 text-cobalt/60 transition hover:bg-cobalt/10 hover:text-cobalt"
            aria-label={`Remove filter: ${chip.label}`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="focus-ring ml-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 underline decoration-slate-300 underline-offset-2 transition hover:text-cobalt"
      >
        Clear all
      </button>
    </div>
  );
}

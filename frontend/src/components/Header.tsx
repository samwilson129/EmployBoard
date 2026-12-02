import { ArrowUpRight, BriefcaseBusiness, Building2, Clock3, Database } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { formatNumber, formatRelative } from "../lib/format";
import type { StatsResponse } from "../types";

interface StatProps {
  icon: LucideIcon;
  label: string;
  value: string;
  loading: boolean;
  title?: string;
}

function Stat({ icon: Icon, label, value, loading, title }: StatProps) {
  return (
    <div className="flex items-center gap-2.5" title={title}>
      <Icon className="h-4 w-4 shrink-0 text-cobalt" aria-hidden />
      <div className="min-w-0">
        <dt className="rule-label">{label}</dt>
        <dd className="mt-0.5 truncate text-sm font-bold tabular-nums text-ink">
          {loading ? (
            <span className="inline-block h-4 w-10 animate-pulse rounded-[2px] bg-slate-200" aria-hidden />
          ) : (
            value
          )}
        </dd>
      </div>
    </div>
  );
}

interface HeaderProps {
  stats: StatsResponse | null;
  loading: boolean;
}

export function Header({ stats, loading }: HeaderProps) {
  return (
    <header className="border-b border-ink/10 bg-paper">
      <div className="mx-auto flex max-w-[1480px] flex-col gap-5 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="flex items-center justify-between gap-8">
          <a href="/" className="focus-ring inline-flex items-center gap-3" aria-label="EmployBoard home">
            <span className="flex h-10 w-10 items-center justify-center rounded-[3px] bg-ink text-paper">
              <BriefcaseBusiness className="h-5 w-5" aria-hidden />
            </span>
            <span>
              <span className="display-title block text-[22px] font-bold leading-none text-ink">
                EmployBoard
              </span>
              <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                The open job index
              </span>
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-xs font-bold uppercase tracking-[0.14em] text-slate-500 md:flex">
            <a href="#results" className="transition hover:text-cobalt">Discover</a>
            <a href="#sources" className="inline-flex items-center gap-1 transition hover:text-cobalt">
              Sources <ArrowUpRight className="h-3 w-3" aria-hidden />
            </a>
          </nav>
        </div>

        <dl className="grid grid-cols-2 gap-x-5 gap-y-3 border-t border-ink/10 pt-4 sm:grid-cols-4 sm:border-t-0 sm:pt-0 lg:gap-x-7">
          <Stat
            icon={BriefcaseBusiness}
            label="Active jobs"
            value={stats ? formatNumber(stats.total_active_jobs) : "—"}
            loading={loading}
            title="Jobs currently listed as open"
          />
          <Stat
            icon={Building2}
            label="Companies"
            value={stats ? formatNumber(stats.active_companies) : "—"}
            loading={loading}
            title="Companies with an active career board"
          />
          <Stat
            icon={Database}
            label="Sources"
            value={stats ? formatNumber(stats.integrated_sources) : "—"}
            loading={loading}
            title="Applicant tracking systems integrated"
          />
          <Stat
            icon={Clock3}
            label="Last sync"
            value={stats ? formatRelative(stats.last_successful_sync) : "—"}
            loading={loading}
            title={stats?.last_successful_sync ?? "No successful sync recorded yet"}
          />
        </dl>
      </div>
    </header>
  );
}

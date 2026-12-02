import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

import { fetchCompanies, fetchFacets, fetchJobs, fetchSources, fetchStats } from "./api";
import { ActiveFilters } from "./components/ActiveFilters";
import { FilterPanel } from "./components/FilterPanel";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { JobCard } from "./components/JobCard";
import { JobDetailPanel } from "./components/JobDetailPanel";
import { Pagination } from "./components/Pagination";
import { SearchToolbar } from "./components/SearchToolbar";
import { EmptyState, ErrorState, JobListSkeleton } from "./components/States";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useUrlState } from "./hooks/useUrlState";
import { useBodyScrollLock, useMediaQuery } from "./hooks/useViewport";
import { clearFilterValue, countActiveFilters } from "./lib/filters";
import { cn, formatNumber } from "./lib/format";
import type {
  CompanyOut,
  FacetsResponse,
  JobFilters,
  JobListResponse,
  SourceProviderOut,
  StatsResponse,
} from "./types";

export default function App() {
  const { filters, selectedJobId, updateFilters, resetFilters, selectJob } = useUrlState();

  const [searchText, setSearchText] = useState(filters.q);
  const debouncedSearch = useDebouncedValue(searchText, 350);
  const filtersQRef = useRef(filters.q);

  useEffect(() => {
    filtersQRef.current = filters.q;
  }, [filters.q]);

  useEffect(() => {
    if (debouncedSearch !== filtersQRef.current) {
      updateFilters({ q: debouncedSearch });
    }
  }, [debouncedSearch, updateFilters]);

  useEffect(() => {
    setSearchText(filters.q);
  }, [filters.q]);

  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [facets, setFacets] = useState<FacetsResponse | null>(null);
  const [companies, setCompanies] = useState<CompanyOut[]>([]);
  const [sources, setSources] = useState<SourceProviderOut[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchStats(controller.signal).then(setStats).catch(() => undefined);
    fetchFacets(controller.signal).then(setFacets).catch(() => undefined);
    fetchCompanies(controller.signal)
      .then((response) => setCompanies(response.items))
      .catch(() => undefined);
    fetchSources(controller.signal)
      .then((response) => setSources(response.items))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const [jobs, setJobs] = useState<JobListResponse | null>(null);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setJobsLoading(true);
    setJobsError(null);

    fetchJobs(filters, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setJobs(response);
        setJobsLoading(false);
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        setJobsError(
          caught instanceof Error ? caught.message : "Unable to reach the EmployBoard API.",
        );
        setJobsLoading(false);
      });

    return () => controller.abort();
  }, [filters, reloadToken]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const isLg = useMediaQuery("(min-width: 1024px)");
  const isXl = useMediaQuery("(min-width: 1280px)");
  const detailIsDrawer = Boolean(selectedJobId) && !isXl;
  useBodyScrollLock(filtersOpen || detailIsDrawer);

  useEffect(() => {
    if (isLg) setFiltersOpen(false);
  }, [isLg]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setFiltersOpen(false);
      if (selectedJobId) selectJob(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedJobId, selectJob]);

  const resultsRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [filters.page]);

  const handleSearchChange = useCallback((value: string) => setSearchText(value), []);

  const handleExampleSearch = useCallback(
    (value: string) => {
      setSearchText(value);
      updateFilters({ q: value, page: 1 });
    },
    [updateFilters],
  );

  const handleSearchSubmit = useCallback(() => {
    updateFilters({ q: searchText.trim(), page: 1 });
  }, [searchText, updateFilters]);

  const handleFilterChange = useCallback(
    (patch: Partial<JobFilters>) => updateFilters(patch),
    [updateFilters],
  );

  const handleRemoveFilter = useCallback(
    (key: keyof JobFilters) => updateFilters(clearFilterValue(filters, key)),
    [filters, updateFilters],
  );

  const handleReset = useCallback(() => {
    resetFilters();
    setSearchText("");
  }, [resetFilters]);

  const handleRetry = useCallback(() => setReloadToken((token) => token + 1), []);

  const activeFilterCount = countActiveFilters(filters);

  const filterPanel = (
    <FilterPanel
      filters={filters}
      facets={facets}
      companies={companies}
      onChange={handleFilterChange}
      onReset={handleReset}
    />
  );

  const filterPanelBare = (
    <FilterPanel
      filters={filters}
      facets={facets}
      companies={companies}
      onChange={handleFilterChange}
      onReset={handleReset}
      showHeader={false}
    />
  );

  return (
    <div className="min-h-screen bg-paper">
      <Header stats={stats} loading={!stats} />

      <main>
        <section className="relative overflow-hidden border-b border-ink/10 bg-[#eeece4]">
          <div className="paper-grid absolute inset-0 opacity-60" aria-hidden />
          <div className="relative mx-auto max-w-[1480px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
              <div className="max-w-3xl">
                <p className="rule-label flex items-center gap-3 text-cobalt">
                  <span className="h-px w-8 bg-cobalt" aria-hidden />
                  A clearer way to find your next role
                </p>
                <h1 className="display-title mt-5 max-w-3xl text-4xl font-bold leading-[0.98] text-ink sm:text-6xl xl:text-7xl">
                  Find the work worth working for.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                  One considered index of open roles from the companies and sources that matter.
                  Search broadly, refine quickly, and apply where the work lives.
                </p>
              </div>
              <div className="hidden border-l border-ink/15 pl-6 lg:block">
                <p className="rule-label text-coral">How it works</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Describe the opportunity you want in plain language. EmployBoard searches
                  titles, companies, skills, locations, and departments together.
                </p>
              </div>
            </div>

            <div className="mt-8 max-w-4xl sm:mt-10">
              <SearchToolbar
                search={searchText}
                onSearchChange={handleSearchChange}
                sort={filters.sort}
                onSortChange={(sort) => updateFilters({ sort })}
                activeFilterCount={activeFilterCount}
                onOpenFilters={() => setFiltersOpen(true)}
                onSubmit={handleSearchSubmit}
                examples={["Remote product design", "Climate roles in Europe", "Senior data analyst"]}
                onExampleSelect={handleExampleSearch}
                hero
              />
            </div>
          </div>
        </section>

        <div id="results" className="mx-auto max-w-[1480px] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
          <div className="flex items-start gap-8">
            {isLg && (
              <aside className="w-60 shrink-0">
                <div className="sticky top-5 max-h-[calc(100vh-2.5rem)] overflow-y-auto scroll-slim pr-6">
                  {filterPanel}
                </div>
              </aside>
            )}

            <section className="min-w-0 flex-1" aria-label="Job results">
              <ActiveFilters
                filters={filters}
                companies={companies}
                onRemove={handleRemoveFilter}
                onReset={handleReset}
              />

              <div ref={resultsRef} className="scroll-mt-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
                  <div>
                    <p className="rule-label text-cobalt">Search results</p>
                    <h2 className="display-title mt-2 text-3xl font-bold text-ink">
                      {filters.q.trim() ? `Roles matching “${filters.q.trim()}”` : "Latest opportunities"}
                    </h2>
                  </div>
                  <p className="text-right text-sm text-slate-500">
                    {jobs ? (
                      <>
                        <span className="font-bold text-ink">
                          {formatNumber(jobs.total)}
                        </span>{" "}
                        {jobs.total === 1 ? "job" : "jobs"}
                      </>
                    ) : (
                      "Loading jobs..."
                    )}
                    {jobsLoading && jobs && (
                      <span className="mt-1 block text-xs text-slate-400">Updating results…</span>
                    )}
                  </p>
                </div>

                <div className="mt-2">
                  {jobsLoading && !jobs ? (
                    <JobListSkeleton />
                  ) : jobsError ? (
                    <ErrorState message={jobsError} onRetry={handleRetry} />
                  ) : jobs && jobs.items.length === 0 ? (
                    <EmptyState onReset={handleReset} hasFilters={activeFilterCount > 0} />
                  ) : (
                    <>
                      <div
                        className={cn(
                          "border-t border-slate-200 transition-opacity",
                          jobsLoading && "pointer-events-none opacity-60",
                        )}
                      >
                        {jobs?.items.map((job) => (
                          <JobCard
                            key={job.job_id}
                            job={job}
                            selected={job.job_id === selectedJobId}
                            onSelect={selectJob}
                          />
                        ))}
                      </div>

                      {jobs && (
                        <Pagination
                          page={jobs.page}
                          pages={jobs.pages}
                          total={jobs.total}
                          limit={jobs.limit}
                          disabled={jobsLoading}
                          onPageChange={(page) => updateFilters({ page }, false)}
                          onLimitChange={(limit) => updateFilters({ limit, page: 1 }, false)}
                        />
                      )}
                    </>
                  )}
                </div>
              </div>
            </section>

            {selectedJobId && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-ink/45 backdrop-blur-[2px] xl:hidden"
                  onClick={() => selectJob(null)}
                  role="presentation"
                />
                <aside
                  className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-ink/10 bg-white shadow-2xl xl:sticky xl:inset-auto xl:top-5 xl:z-auto xl:h-[calc(100vh-2.5rem)] xl:w-[440px] xl:max-w-none xl:shrink-0 xl:border xl:shadow-[0_12px_40px_rgba(24,36,43,0.08)]"
                  aria-label="Job details"
                >
                  <JobDetailPanel jobId={selectedJobId} onClose={() => selectJob(null)} />
                </aside>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer sources={sources} />

      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={() => setFiltersOpen(false)}
            role="presentation"
          />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <h2 className="display-title text-2xl font-bold text-ink">Refine</h2>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="focus-ring rounded-[2px] border border-slate-300 p-1.5 text-slate-500 transition hover:border-cobalt hover:text-cobalt"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scroll-slim p-4">{filterPanelBare}</div>
            <div className="flex gap-2 border-t border-ink/10 p-4">
              <button
                type="button"
                onClick={handleReset}
                className="focus-ring flex-1 rounded-[2px] border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-slate-700 transition hover:border-cobalt"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="focus-ring flex-1 rounded-[2px] bg-cobalt px-3 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-ink"
              >
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

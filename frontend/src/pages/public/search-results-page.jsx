import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { api } from "@/lib/api-client";
import { CatalogSearchForm } from "@/components/shared/catalog-search-form";
import { CatalogMaterialCard } from "@/components/shared/catalog-material-card";
import { BackButton } from "@/components/shared/back-button";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const MATERIAL_TYPES = [
  "Book", "Journal / Periodical", "Thesis / Dissertation",
  "Reference Material", "Audio-Visual", "Map", "Pamphlet / Clipping", "Other",
];

const LANGUAGES = ["English", "Filipino", "Cebuano", "Ilocano", "Spanish", "Other"];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_RANGES = [
  { label: "Last 5 years",  from: CURRENT_YEAR - 5,  to: CURRENT_YEAR },
  { label: "2010 – 2019",   from: 2010,               to: 2019 },
  { label: "2000 – 2009",   from: 2000,               to: 2009 },
  { label: "Before 2000",   from: 1400,               to: 1999 },
];

function FilterPanel({ searchParams, setSearchParams, categories, onClose }) {
  function setFilter(key, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      next.delete("page");
      return next;
    });
  }

  function clearAll() {
    setSearchParams((prev) => {
      const next = new URLSearchParams();
      const keep = ["q", "title", "author", "subject", "isbn", "call_number"];
      keep.forEach((k) => { if (prev.get(k)) next.set(k, prev.get(k)); });
      return next;
    });
  }

  const activeFilters = ["material_type", "language", "category_id", "year_from", "availability"]
    .filter((k) => searchParams.get(k));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-primary" />
          <span className="text-sm font-semibold">Filters</span>
          {activeFilters.length > 0 && (
            <Badge variant="secondary" className="text-[10px]">{activeFilters.length}</Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          {activeFilters.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs text-muted-foreground hover:text-destructive"
            >
              Clear all
            </button>
          )}
          {onClose && (
            <button type="button" onClick={onClose} className="ml-2 text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Availability */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Availability
        </p>
        <div className="space-y-1.5">
          {[
            { label: "All items",        value: "" },
            { label: "Available now",    value: "available" },
          ].map(({ label, value }) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="availability"
                className="accent-primary"
                checked={searchParams.get("availability") === value || (!searchParams.get("availability") && value === "")}
                onChange={() => setFilter("availability", value)}
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Material Type */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Material Type
        </p>
        <div className="space-y-1.5">
          {MATERIAL_TYPES.map((t) => (
            <label key={t} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="material_type"
                className="accent-primary"
                checked={searchParams.get("material_type") === t}
                onChange={() => setFilter("material_type", t === searchParams.get("material_type") ? "" : t)}
              />
              {t}
            </label>
          ))}
        </div>
      </div>

      {/* Language */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Language
        </p>
        <select
          value={searchParams.get("language") || ""}
          onChange={(e) => setFilter("language", e.target.value)}
          className="w-full rounded-lg border border-border bg-white px-3 py-1.5 text-sm"
        >
          <option value="">All languages</option>
          {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {/* Category */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Category
        </p>
        <select
          value={searchParams.get("category_id") || ""}
          onChange={(e) => setFilter("category_id", e.target.value)}
          className="w-full rounded-lg border border-border bg-white px-3 py-1.5 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Year range */}
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Publication Year
        </p>
        <div className="space-y-1.5">
          {YEAR_RANGES.map(({ label, from, to }) => {
            const active =
              searchParams.get("year_from") === String(from) &&
              searchParams.get("year_to") === String(to);
            return (
              <label key={label} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="year_range"
                  className="accent-primary"
                  checked={active}
                  onChange={() => {
                    if (active) {
                      setSearchParams((prev) => {
                        const next = new URLSearchParams(prev);
                        next.delete("year_from");
                        next.delete("year_to");
                        return next;
                      });
                    } else {
                      setSearchParams((prev) => {
                        const next = new URLSearchParams(prev);
                        next.set("year_from", String(from));
                        next.set("year_to", String(to));
                        next.delete("page");
                        return next;
                      });
                    }
                  }}
                />
                {label}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const page = Number(searchParams.get("page") || 1);

  const initialValues = {
    q:           searchParams.get("q") || "",
    title:       searchParams.get("title") || "",
    author:      searchParams.get("author") || "",
    subject:     searchParams.get("subject") || "",
    isbn:        searchParams.get("isbn") || "",
    call_number: searchParams.get("call_number") || "",
    category_id: searchParams.get("category_id") || "",
  };

  const { data: options } = useQuery({
    queryKey: ["catalog-home-options"],
    queryFn: async () => (await api.get("/catalog/home")).data.data,
  });

  const { data, isFetching } = useQuery({
    queryKey: ["catalog-results", searchParams.toString()],
    queryFn: async () => (await api.get("/catalog/search", {
      params: Object.fromEntries(searchParams.entries()),
    })).data,
  });

  const total    = data?.meta?.total ?? 0;
  const lastPage = data?.meta?.last_page ?? 1;
  const results  = data?.data || [];

  const activeFilterCount = ["material_type", "language", "availability", "year_from"]
    .filter((k) => searchParams.get(k)).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white pb-20">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
        <div className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle at 20% 50%, #6366f1 0%, transparent 50%), radial-gradient(circle at 80% 30%, #3b82f6 0%, transparent 40%)",
          }}
        />
        <div className="page-wrap relative py-6 space-y-4">
          <BackButton 
            to="/" 
            label="Back to Home" 
            className="text-white/70 hover:text-white hover:bg-white/10 border-white/20"
            variant="outline"
          />
          
          <div className="flex items-start gap-4 pb-2">
            <div className="hidden sm:flex shrink-0 items-center justify-center size-12 rounded-xl bg-white/10 text-white backdrop-blur-sm">
              <Search className="size-6" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Search Results
              </h1>
              <p className="text-base text-white/70">
                {total > 0 
                  ? `${total.toLocaleString()} record${total !== 1 ? "s" : ""} found`
                  : "No results found"
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="page-wrap space-y-6 pt-6">
        {/* Search Form Card */}
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/5 to-purple-500/5 blur-xl" />
          <div className="relative rounded-xl border border-slate-200/60 bg-white/80 backdrop-blur-sm p-4 shadow-sm">
            <CatalogSearchForm
              categories={options?.featured_categories || []}
              full
              initialValues={initialValues}
            />
          </div>
        </div>

      <div className="flex gap-6">
        {/* ── Desktop filter sidebar ────────────────────── */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-20 rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm">
            <FilterPanel
              searchParams={searchParams}
              setSearchParams={setSearchParams}
              categories={options?.featured_categories || []}
            />
          </div>
        </aside>

        {/* ── Results ──────────────────────────────────── */}
        <div className="min-w-0 flex-1 space-y-4">
          {/* Mobile filter toggle */}
          <div className="flex items-center justify-between lg:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen(true)}
              className="border-slate-300 shadow-sm"
            >
              <Filter className="mr-1.5 size-4" />
              Filters
              {activeFilterCount > 0 && (
                <Badge className="ml-1.5 bg-indigo-100 text-indigo-700 border-indigo-200 text-[10px]">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </div>

          {/* Mobile filter drawer */}
          {mobileFiltersOpen && (
            <>
              <button
                type="button"
                className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <div className="fixed bottom-0 left-0 right-0 z-50 max-h-[80vh] overflow-y-auto rounded-t-3xl border-t border-slate-200 bg-white p-6 shadow-2xl lg:hidden">
                <FilterPanel
                  searchParams={searchParams}
                  setSearchParams={setSearchParams}
                  categories={options?.featured_categories || []}
                  onClose={() => setMobileFiltersOpen(false)}
                />
              </div>
            </>
          )}

          {isFetching ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 py-16 text-center">
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-slate-100">
                <Search className="size-8 text-slate-400" />
              </div>
              <p className="text-lg font-medium text-slate-700">No materials matched your search.</p>
              <p className="mt-1 text-sm text-slate-500">Try a different keyword or remove some filters.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((material) => (
                <CatalogMaterialCard key={material.id} material={material} />
              ))}
            </div>
          )}

          <Pagination
            currentPage={page}
            totalPages={lastPage}
            onPageChange={(nextPage) => {
              const params = new URLSearchParams(searchParams);
              params.set("page", String(nextPage));
              setSearchParams(params);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </div>
      </div>
    </div>
  );
}

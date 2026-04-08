import { useQuery } from "@tanstack/react-query";
import { BookOpen, Search, BookMarked, Sparkles, ArrowRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import { api } from "@/lib/api-client";
import { CatalogSearchForm } from "@/components/shared/catalog-search-form";
import { CatalogMaterialCard } from "@/components/shared/catalog-material-card";
import { Badge } from "@/components/ui/badge";

function StatPill({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm px-4 py-2.5 text-sm text-white border border-white/10 transition-all hover:bg-white/15 hover:border-white/20">
      <Icon className="size-4 text-indigo-300" />
      <span className="font-bold">{value ?? "—"}</span>
      <span className="text-white/70">{label}</span>
    </div>
  );
}

export function HomePage() {
  const { data } = useQuery({
    queryKey: ["catalog-home"],
    queryFn: async () => (await api.get("/catalog/home")).data.data,
  });

  const stats = data?.stats || {};

  return (
    <div className="space-y-16 pb-20">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="page-wrap pt-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-6 py-16 text-white shadow-2xl sm:px-10 lg:px-14">
          {/* Background pattern */}
          <div className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(circle at 20% 50%, #6366f1 0%, transparent 50%), radial-gradient(circle at 80% 20%, #3b82f6 0%, transparent 40%), radial-gradient(circle at 50% 80%, #8b5cf6 0%, transparent 30%)",
            }}
          />
          
          {/* Floating decorative elements */}
          <div className="pointer-events-none absolute right-10 top-10 size-32 rounded-full bg-indigo-500/10 blur-2xl" />
          <div className="pointer-events-none absolute bottom-10 left-20 size-24 rounded-full bg-purple-500/10 blur-2xl" />

          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-6">
              <Badge className="bg-indigo-500/20 text-indigo-200 border-indigo-500/30 px-3 py-1.5">
                <Sparkles className="mr-1.5 size-3" />
                Public Catalog — OPAC
              </Badge>

              <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Discover library resources, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">fast.</span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
                Search by title, author, subject, ISBN, or call number. See live availability and exact shelf location for every copy.
              </p>

              {/* Quick stats */}
              <div className="flex flex-wrap gap-2 pt-2">
                <StatPill icon={BookMarked} label="titles" value={stats.total_titles?.toLocaleString()} />
                <StatPill icon={BookOpen}   label="copies"  value={stats.total_copies?.toLocaleString()} />
                <StatPill icon={Search}     label="available" value={stats.available_copies?.toLocaleString()} />
              </div>
            </div>

            <CatalogSearchForm categories={data?.featured_categories || []} />
          </div>
        </div>
      </section>

      {/* ── Featured Categories ──────────────────────────── */}
      {(data?.featured_categories || []).length > 0 && (
        <section className="page-wrap space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-600">Browse by Subject</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Featured Categories</h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {(data.featured_categories).map((cat) => (
              <NavLink
                key={cat.id}
                to={`/catalog/results?category_id=${cat.id}`}
                className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-indigo-600 hover:text-white hover:border-indigo-600 hover:shadow-md hover:shadow-indigo-500/20"
              >
                {cat.name}
                <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-[10px] group-hover:bg-white/20 group-hover:text-white group-hover:border-transparent transition-colors">
                  {cat.materials_count}
                </Badge>
              </NavLink>
            ))}
          </div>
        </section>
      )}

      {/* ── Recently Added ───────────────────────────────── */}
      <section className="page-wrap space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-600">
              Collection Highlights
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Recently Added Materials</h2>
          </div>
          <NavLink
            to="/catalog/results"
            className="group flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            View all
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </NavLink>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {(data?.featured_materials || []).map((material) => (
            <CatalogMaterialCard key={material.id} material={material} />
          ))}
        </div>
      </section>
    </div>
  );
}

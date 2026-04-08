import { useQuery } from "@tanstack/react-query";
import { Search, Sparkles } from "lucide-react";
import { api } from "@/lib/api-client";
import { CatalogSearchForm } from "@/components/shared/catalog-search-form";
import { BackButton } from "@/components/shared/back-button";
import { Badge } from "@/components/ui/badge";

export function CatalogPage() {
  const { data } = useQuery({
    queryKey: ["catalog-home-options"],
    queryFn: async () => (await api.get("/catalog/home")).data.data,
  });

  return (
    <div className="min-h-[80vh] pb-20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/50 to-slate-50">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-40 -top-40 size-80 rounded-full bg-indigo-200/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 size-60 rounded-full bg-blue-200/20 blur-3xl" />
        </div>

        <div className="page-wrap relative space-y-6 py-10">
          {/* Back Button */}
          <BackButton to="/" label="Back to Home" variant="outline" className="bg-white/80 backdrop-blur-sm border-border/50 shadow-sm hover:shadow-md" />

          {/* Header */}
          <div className="space-y-4">
            <Badge className="bg-indigo-100 text-indigo-700 border-indigo-200 px-3 py-1">
              <Sparkles className="mr-1.5 size-3" />
              Advanced Search
            </Badge>

            <div className="flex items-start gap-4">
              <div className="hidden sm:flex shrink-0 items-center justify-center size-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25">
                <Search className="size-7" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                  Catalog Search
                </h1>
                <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                  Search by title, author, subject, ISBN, call number, or browse by category to find exactly what you need.
                </p>
              </div>
            </div>
          </div>

          {/* Search Form Card */}
          <div className="relative mt-8">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 blur-xl" />
            <div className="relative rounded-2xl border border-white/60 bg-white/80 backdrop-blur-sm p-6 sm:p-8 shadow-xl shadow-slate-200/50">
              <CatalogSearchForm categories={data?.featured_categories || []} full />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

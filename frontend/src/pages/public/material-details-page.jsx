import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { BookOpen, Copy, ExternalLink, MapPin, Package2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import { PublicBorrowRequestDialog } from "@/components/shared/public-borrow-request-dialog";
import { BackButton } from "@/components/shared/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { HoldingStatusBadge } from "@/components/shared/holding-status-badge";

// ── Citation formatters ───────────────────────────────────────────────────────
function buildApa(m) {
  const authors = Array.isArray(m.authors) ? m.authors : [];
  const authorStr = authors.length
    ? authors.map((a) => {
        const parts = typeof a === "string" ? a.split(" ") : [a];
        const name = typeof a === "string" ? a : a;
        const last = name.split(",")[0] || name;
        const first = name.includes(",") ? name.split(",")[1]?.trim() : "";
        return first ? `${last}, ${first.charAt(0)}.` : last;
      }).join(", ")
    : "Unknown Author";
  const year = m.publication_year ? `(${m.publication_year})` : "(n.d.)";
  const title = m.edition
    ? `*${m.title}* (${m.edition} ed.)`
    : `*${m.title}*`;
  const pub = [m.publisher].filter(Boolean).join(": ");
  return `${authorStr} ${year}. ${title}. ${pub}`.trim().replace(/\.$/, "") + ".";
}

function buildMla(m) {
  const authors = Array.isArray(m.authors) ? m.authors : [];
  const authorStr = authors.length ? authors[0] : "Unknown Author";
  const title = `*${m.title}*`;
  const edition = m.edition ? `, ${m.edition} ed.` : "";
  const pub = m.publisher || "";
  const year = m.publication_year || "n.d.";
  return `${authorStr}. ${title}${edition}. ${pub}, ${year}.`.replace(/,\s*\./g, ".");
}

function buildChicago(m) {
  const authors = Array.isArray(m.authors) ? m.authors : [];
  const authorStr = authors.length ? authors.join(", ") : "Unknown Author";
  const title = `*${m.title}*`;
  const pub = m.publisher || "";
  const year = m.publication_year || "n.d.";
  return `${authorStr}. ${title}. ${pub}, ${year}.`.replace(/,\s*\./g, ".");
}

function CitationBox({ label, text }) {
  function copy() {
    navigator.clipboard.writeText(text).then(() => toast.success(`${label} citation copied.`));
  }
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
        >
          <Copy className="size-3" /> Copy
        </button>
      </div>
      <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs leading-relaxed text-foreground">
        {text}
      </p>
    </div>
  );
}

function MetaRow({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export function PublicMaterialDetailsPage() {
  const { materialId } = useParams();
  const [requestOpen, setRequestOpen] = useState(false);
  const [citationOpen, setCitationOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["public-material", materialId],
    queryFn: async () => (await api.get(`/catalog/materials/${materialId}`)).data.data,
  });

  if (!data) {
    return (
      <div className="page-wrap py-20">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-muted" />
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <div className="h-80 animate-pulse rounded-xl bg-muted" />
            <div className="space-y-4">
              <div className="h-10 w-3/4 animate-pulse rounded-lg bg-muted" />
              <div className="h-6 w-1/2 animate-pulse rounded-lg bg-muted" />
              <div className="h-32 animate-pulse rounded-xl bg-muted" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const availableHolding = (data.holdings || []).find((h) => h.status === "available");
  const authors = Array.isArray(data.authors) ? data.authors : [];
  const subjects = Array.isArray(data.subjects) ? data.subjects : [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white pb-20">
      {/* Header with gradient */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900">
        <div className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle at 30% 50%, #6366f1 0%, transparent 50%), radial-gradient(circle at 70% 30%, #3b82f6 0%, transparent 40%)",
          }}
        />
        <div className="page-wrap relative py-6">
          <BackButton 
            to="/" 
            label="Back to Catalog" 
            className="text-white/70 hover:text-white hover:bg-white/10 border-white/20"
            variant="outline"
          />
        </div>
      </div>

      <div className="page-wrap relative -mt-2 space-y-6">
        {/* ── Top — Cover + Metadata ─────────────────────── */}
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Cover with enhanced styling */}
          <div className="relative">
            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 blur-xl" />
            <div className="relative overflow-hidden rounded-2xl border-2 border-white bg-white shadow-2xl shadow-slate-200/50">
              {data.cover_image ? (
                <img
                  src={data.cover_image}
                  alt={data.title}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  style={{ minHeight: 360 }}
                />
              ) : (
                <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 to-slate-50 text-muted-foreground">
                  <div className="rounded-full bg-slate-200/50 p-4">
                    <BookOpen className="size-12 text-slate-400" />
                  </div>
                  <span className="text-sm font-medium">No cover image</span>
                </div>
              )}
            </div>
          </div>

          {/* Main info with enhanced styling */}
          <div className="space-y-5 pt-4">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {data.material_type && (
                  <Badge className="bg-slate-100 text-slate-700 border-slate-200 font-medium">
                    {data.material_type}
                  </Badge>
                )}
                <Badge className={data.available_copies > 0 
                  ? "bg-emerald-100 text-emerald-700 border-emerald-200" 
                  : "bg-amber-100 text-amber-700 border-amber-200"
                }>
                  <Sparkles className="mr-1 size-3" />
                  {data.availability_status}
                </Badge>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold leading-tight text-slate-900 tracking-tight">
                {data.title}
              </h1>
              {data.subtitle && (
                <p className="mt-2 text-xl text-slate-600">{data.subtitle}</p>
              )}
              <p className="mt-3 text-lg text-indigo-600 font-medium">
                {authors.filter(Boolean).join("; ")}
              </p>
            </div>

            {/* Core fields grid with glass effect */}
            <div className="grid gap-3 rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
              <MetaRow label="Publisher"        value={data.publisher} />
              <MetaRow label="Publication Year" value={data.publication_year} />
              <MetaRow label="Edition"          value={data.edition} />
              <MetaRow label="Language"         value={data.language} />
              <MetaRow label="ISBN"             value={data.isbn} />
              <MetaRow label="ISSN"             value={data.issn} />
              <MetaRow label="DDC Class"        value={data.ddc_class} />
              <MetaRow label="Category"         value={data.category} />
              <MetaRow label="Physical Desc."   value={data.physical_description} />
              {data.series_title && (
                <MetaRow label="Series" value={`${data.series_title}${data.series_number ? ` (${data.series_number})` : ""}`} />
              )}
            </div>

            {/* Availability with icons */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-100/50 px-4 py-3">
              <div className="flex items-center gap-2 text-sm">
                <div className="rounded-full bg-indigo-100 p-1.5">
                  <Package2 className="size-4 text-indigo-600" />
                </div>
                <span className="text-slate-600">
                  <strong className="text-slate-900">{data.available_copies}</strong> of{" "}
                  <strong className="text-slate-900">{data.total_copies}</strong> copies available
                </span>
              </div>
              {(data.shelf_locations || []).length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <div className="rounded-full bg-emerald-100 p-1.5">
                    <MapPin className="size-4 text-emerald-600" />
                  </div>
                  <span className="text-slate-600">{data.shelf_locations.join(", ")}</span>
                </div>
              )}
            </div>

            {/* Actions with enhanced buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              {availableHolding && (
                <Button 
                  onClick={() => setRequestOpen(true)}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/25"
                  size="lg"
                >
                  Request to Borrow
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={() => setCitationOpen((v) => !v)}
                className="border-slate-300 hover:bg-slate-100"
                size="lg"
              >
                <ExternalLink className="mr-2 size-4" />
                {citationOpen ? "Hide Citation" : "Export Citation"}
              </Button>
            </div>

            {/* Citation panel with glass effect */}
            {citationOpen && (
              <Card className="border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 shadow-lg">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Citation Formats</CardTitle>
                  <CardDescription>Click "Copy" next to any format to copy to clipboard.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CitationBox label="APA"     text={buildApa(data)} />
                  <CitationBox label="MLA"     text={buildMla(data)} />
                  <CitationBox label="Chicago" text={buildChicago(data)} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>

      {/* ── Description ───────────────────────────────── */}
      {data.description && (
        <Card className="border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <div className="rounded-lg bg-blue-100 p-1.5">
                <BookOpen className="size-4 text-blue-600" />
              </div>
              Description
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-slate-600">{data.description}</p>
          </CardContent>
        </Card>
      )}

      {/* ── Notes ─────────────────────────────────────── */}
      {data.notes && (
        <Card className="border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-slate-600">{data.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* ── Subjects ──────────────────────────────────── */}
      {subjects.length > 0 && (
        <Card className="border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Subject Headings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {subjects.map((s, i) => (
                <Badge 
                  key={i} 
                  className="bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 transition-colors cursor-default"
                >
                  {typeof s === "string" ? s : s.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Holdings ──────────────────────────────────── */}
      <Card className="border-slate-200/60 bg-gradient-to-br from-white to-slate-50/50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-100 p-1.5">
              <Package2 className="size-4 text-emerald-600" />
            </div>
            Copies &amp; Availability
          </CardTitle>
          <CardDescription>
            Individual copy status, shelf location, and accession details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(data.holdings || []).length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-8 text-center">
              <p className="text-sm text-muted-foreground">No copies registered.</p>
            </div>
          ) : (
            (data.holdings || []).map((holding) => (
              <div
                key={holding.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-all hover:shadow-md hover:border-slate-300"
              >
                <div className="space-y-1">
                  <p className="font-mono text-sm font-semibold text-slate-900">{holding.accession_number}</p>
                  <p className="text-xs text-slate-500">
                    {holding.call_number}
                    {holding.volume ? ` · Vol. ${holding.volume}` : ""}
                    {holding.copy_number ? ` · c.${holding.copy_number}` : ""}
                    {holding.shelf_location ? ` · ${holding.shelf_location}` : ""}
                  </p>
                </div>
                <HoldingStatusBadge status={holding.status} />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Borrow dialog */}
      {availableHolding && (
        <PublicBorrowRequestDialog
          open={requestOpen}
          onOpenChange={setRequestOpen}
          materialTitle={data.title}
          holdingId={availableHolding.id}
        />
      )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NavLink, useParams } from "react-router-dom";
import {
  BookOpen, MapPin, Package2, Hash, Globe, Calendar,
  Building2, Tag, FileText, BookMarked, Layers,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { BackButton } from "@/components/shared/back-button";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HoldingStatusBadge } from "@/components/shared/holding-status-badge";

function MetaField({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 shrink-0 rounded-md bg-muted p-1.5">
        <Icon className="size-3.5 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm font-medium wrap-break-word">{value}</p>
      </div>
    </div>
  );
}

export function AdminMaterialDetailsPage() {
  const { materialId } = useParams();
  const [tab, setTab] = useState("bibliographic");

  const { data, isLoading } = useQuery({
    queryKey: ["material-details", materialId],
    queryFn: async () => (await api.get(`/materials/${materialId}`)).data.data,
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-muted" />
        <div className="h-12 w-72 animate-pulse rounded-lg bg-muted" />
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const authors  = (data.authors  || []).map((a) => a.full_name).filter(Boolean);
  const subjects = data.subjects  || [];

  return (
    <div className="space-y-6">
      <BackButton to="/admin/materials" label="Back to Materials" />

      <PageHeader
        eyebrow="Bibliographic Records"
        title={data.title}
        description={data.subtitle || "Detailed bibliographic profile and copy inventory."}
        actions={
          <Button asChild>
            <NavLink to={`/admin/materials/${data.id}/edit`}>Edit Material</NavLink>
          </Button>
        }
      />

      {/* ── Hero summary strip ──────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Package2 className="size-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Copies</p>
            <p className="text-2xl font-bold">{data.total_copies ?? "—"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="rounded-lg bg-emerald-500/10 p-2.5">
            <BookOpen className="size-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Available</p>
            <p className="text-2xl font-bold text-emerald-600">{data.available_copies ?? "—"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="rounded-lg bg-indigo-500/10 p-2.5">
            <Globe className="size-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Language</p>
            <p className="text-sm font-semibold">{data.language || "—"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="rounded-lg bg-amber-500/10 p-2.5">
            <Calendar className="size-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Year Published</p>
            <p className="text-sm font-semibold">{data.publication_year || "—"}</p>
          </div>
        </div>
      </div>

      {/* ── Main content grid ───────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        {/* Cover image */}
        <div className="overflow-hidden rounded-xl border border-border bg-muted shadow-sm">
          {data.cover_image ? (
            <img
              src={data.cover_image}
              alt={data.title}
              className="h-full w-full object-cover"
              style={{ minHeight: 280 }}
            />
          ) : (
            <div className="flex min-h-70 flex-col items-center justify-center gap-2 text-muted-foreground">
              <BookOpen className="size-10 opacity-25" />
              <span className="text-xs">No cover image</span>
            </div>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="bibliographic">Bibliographic Data</TabsTrigger>
            <TabsTrigger value="holdings">
              Holdings
              {data.total_copies > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-[10px]">
                  {data.total_copies}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── Bibliographic Tab ───────────────────────── */}
          <TabsContent value="bibliographic" className="mt-4 space-y-4">
            {/* Authors + Subjects */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Access Points</CardTitle>
                <CardDescription>Authors and subject headings for discovery.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Authors
                  </p>
                  {authors.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {authors.map((name, i) => (
                        <Badge key={i} variant="secondary" className="font-normal">
                          {name}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No authors listed.</p>
                  )}
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Subject Headings
                  </p>
                  {subjects.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {subjects.map((s) => (
                        <Badge key={s.id} variant="outline" className="font-normal">
                          <Tag className="mr-1 size-3" />
                          {s.name}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No subjects assigned.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Core identifiers */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Identifiers &amp; Classification</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <MetaField icon={Hash}       label="ISBN"             value={data.isbn} />
                <MetaField icon={Hash}       label="ISSN"             value={data.issn} />
                <MetaField icon={BookMarked} label="DDC Class"        value={data.ddc_class} />
                <MetaField icon={Layers}     label="Material Type"    value={data.material_type} />
                <MetaField icon={Tag}        label="Category"         value={data.category?.name} />
                <MetaField icon={Building2}  label="Publisher"        value={data.publisher?.name} />
                <MetaField icon={Calendar}   label="Edition"          value={data.edition} />
                <MetaField icon={FileText}   label="Physical Desc."   value={data.physical_description} />
                {data.series_title && (
                  <MetaField
                    icon={Layers}
                    label="Series"
                    value={`${data.series_title}${data.series_number ? ` (${data.series_number})` : ""}`}
                  />
                )}
              </CardContent>
            </Card>

            {/* Description */}
            {data.description && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">{data.description}</p>
                </CardContent>
              </Card>
            )}

            {/* Notes */}
            {data.notes && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">{data.notes}</p>
                </CardContent>
              </Card>
            )}

            {/* Table of contents */}
            {data.table_of_contents && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Table of Contents</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {data.table_of_contents}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ── Holdings Tab ────────────────────────────── */}
          <TabsContent value="holdings" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Copy Inventory</CardTitle>
                <CardDescription>
                  Accession numbers, call numbers, shelf locations, and status per copy.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {(data.holdings || []).length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border py-12 text-center">
                    <Package2 className="mx-auto mb-2 size-8 text-muted-foreground/40" />
                    <p className="text-sm text-muted-foreground">No copies registered for this title.</p>
                  </div>
                ) : (
                  (data.holdings || []).map((holding) => (
                    <div
                      key={holding.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3 transition-colors hover:bg-muted/40"
                    >
                      <div className="space-y-0.5">
                        <p className="font-mono text-sm font-semibold">{holding.accession_number}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                          {holding.call_number && (
                            <span className="flex items-center gap-1">
                              <Hash className="size-3" /> {holding.call_number}
                            </span>
                          )}
                          {holding.shelf_location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="size-3" /> {holding.shelf_location}
                            </span>
                          )}
                          {holding.volume    && <span>Vol. {holding.volume}</span>}
                          {holding.copy_number && <span>c.{holding.copy_number}</span>}
                        </div>
                      </div>
                      <HoldingStatusBadge status={holding.status} />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

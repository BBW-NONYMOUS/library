import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckSquare2, Printer, QrCode, RefreshCw, Square } from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { HoldingStatusBadge } from "@/components/shared/holding-status-badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

function LabelPreview({ label }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-border bg-white p-4 font-mono text-xs shadow-sm">
      {/* Barcode simulation */}
      <div className="mb-2 flex h-10 items-end gap-px overflow-hidden rounded">
        {Array.from({ length: 48 }, (_, i) => (
          <div
            key={i}
            className="flex-1 bg-foreground"
            style={{ height: `${30 + ((i * 17 + 7) % 30)}%`, opacity: i % 3 === 0 ? 0.1 : 1 }}
          />
        ))}
      </div>
      <p className="mb-2 text-center text-[10px] tracking-widest">{label.accession_number}</p>

      <div className="flex items-start gap-2">
        {/* QR code simulation */}
        <div className="grid shrink-0 grid-cols-5 gap-px rounded border border-border p-0.5">
          {Array.from({ length: 25 }, (_, i) => (
            <div
              key={i}
              className="size-2"
              style={{ background: (i + Math.floor(i / 5)) % 3 === 0 ? "#0f172a" : "transparent" }}
            />
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-bold leading-tight">{label.call_number || "—"}</p>
          {label.volume && (
            <p className="text-muted-foreground">Vol. {label.volume}</p>
          )}
          <p className="text-muted-foreground">c.{label.copy_number}</p>
        </div>
      </div>

      <p className="mt-2 truncate text-[9px] text-muted-foreground">{label.material_title}</p>
    </div>
  );
}

export function LabelsPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(new Set());
  const [search, setSearch] = useState("");

  const { data: labels = [], isLoading } = useQuery({
    queryKey: ["labels"],
    queryFn: async () => (await api.get("/labels")).data.data,
  });

  const markPrintedMutation = useMutation({
    mutationFn: (ids) => api.post("/labels/mark-printed", { ids }),
    onSuccess: () => {
      toast.success("Labels marked as printed.");
      setSelected(new Set());
      queryClient.invalidateQueries({ queryKey: ["labels"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const filtered = labels.filter((l) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      l.accession_number?.toLowerCase().includes(q) ||
      l.call_number?.toLowerCase().includes(q) ||
      l.material_title?.toLowerCase().includes(q)
    );
  });

  const allSelected = filtered.length > 0 && filtered.every((l) => selected.has(l.id));

  function toggleAll() {
    if (allSelected) {
      setSelected((prev) => {
        const next = new Set(prev);
        filtered.forEach((l) => next.delete(l.id));
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = new Set(prev);
        filtered.forEach((l) => next.add(l.id));
        return next;
      });
    }
  }

  function toggleOne(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handlePrint() {
    window.print();
  }

  const selectedLabels = filtered.filter((l) => selected.has(l.id));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Holdings"
        title="Print Labels"
        description="Generate barcode and call-number labels for physical copies. Select items and print."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search accession, call number, or title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          {selected.size > 0 && (
            <Badge variant="secondary">{selected.size} selected</Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={toggleAll}>
            {allSelected
              ? <><CheckSquare2 className="mr-1.5 size-4" /> Deselect All</>
              : <><Square className="mr-1.5 size-4" /> Select All</>}
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={selected.size === 0 || markPrintedMutation.isPending}
            onClick={() => markPrintedMutation.mutate([...selected])}
          >
            <RefreshCw className="mr-1.5 size-4" />
            Mark as Printed
          </Button>

          <Button
            size="sm"
            disabled={selected.size === 0}
            onClick={handlePrint}
          >
            <Printer className="mr-1.5 size-4" />
            Print {selected.size > 0 ? `(${selected.size})` : ""}
          </Button>
        </div>
      </div>

      {/* Unprinted notice */}
      {labels.filter((l) => !l.barcode_printed).length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <QrCode className="size-4 shrink-0" />
          <span>
            <strong>{labels.filter((l) => !l.barcode_printed).length}</strong> holding(s) have not yet had labels printed.
          </span>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            No holdings found matching your search.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((label) => (
            <div
              key={label.id}
              onClick={() => toggleOne(label.id)}
              className={`cursor-pointer rounded-xl border-2 p-1 transition-all ${
                selected.has(label.id)
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-transparent hover:border-border"
              }`}
            >
              <LabelPreview label={label} />
              <div className="mt-2 flex items-center justify-between px-1">
                <p className="truncate text-xs font-medium text-foreground">
                  {label.material_title}
                </p>
                {label.barcode_printed ? (
                  <Badge variant="secondary" className="text-[10px]">Printed</Badge>
                ) : (
                  <Badge variant="outline" className="border-amber-300 text-amber-700 text-[10px]">
                    Pending
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Print preview (hidden on screen, visible on print) */}
      <div className="hidden print:block">
        <div className="grid grid-cols-3 gap-4">
          {selectedLabels.map((label) => (
            <LabelPreview key={label.id} label={label} />
          ))}
        </div>
      </div>
    </div>
  );
}

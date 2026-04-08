import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Search } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const MATERIAL_TYPES = [
  "Book",
  "Journal / Periodical",
  "Thesis / Dissertation",
  "Reference Material",
  "Audio-Visual",
  "Map",
  "Pamphlet / Clipping",
  "Other",
];

const LANGUAGES = [
  "English", "Filipino", "Cebuano", "Ilocano", "Spanish", "Chinese", "Japanese", "Other",
];

export function MaterialForm({
  schema,
  defaultValues,
  categories,
  publishers,
  authors,
  subjects,
  onSubmit,
  isSubmitting,
}) {
  const [isbnLoading, setIsbnLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  async function handleIsbnLookup() {
    const isbn = form.getValues("isbn")?.replace(/[^0-9X]/gi, "");
    if (!isbn || isbn.length < 10) {
      toast.error("Enter a valid ISBN-10 or ISBN-13 first.");
      return;
    }
    setIsbnLoading(true);
    try {
      const res = await api.get(`/isbn-lookup/${isbn}`);
      const d = res.data.data;
      if (d.title)                form.setValue("title", d.title);
      if (d.subtitle)             form.setValue("subtitle", d.subtitle);
      if (d.publication_year)     form.setValue("publication_year", d.publication_year);
      if (d.description)          form.setValue("description", d.description);
      if (d.cover_image)          form.setValue("cover_image", d.cover_image);
      if (d.physical_description) form.setValue("physical_description", d.physical_description);
      toast.success("Metadata fetched from Open Library.");
    } catch (err) {
      toast.error(getErrorMessage(err) || "ISBN not found in Open Library.");
    } finally {
      setIsbnLoading(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

      {/* ── Identification ─────────────────────────────── */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Identification</CardTitle>
          <CardDescription>Core identifiers and material format.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <FormField>
            <FormLabel>Title <span className="text-destructive">*</span></FormLabel>
            <Input {...form.register("title")} placeholder="Main title of the material" />
            <FormMessage>{form.formState.errors.title?.message}</FormMessage>
          </FormField>

          <FormField>
            <FormLabel>Subtitle</FormLabel>
            <Input {...form.register("subtitle")} placeholder="Subtitle (if any)" />
          </FormField>

          <FormField>
            <FormLabel>ISBN</FormLabel>
            <div className="flex gap-2">
              <Input
                {...form.register("isbn")}
                placeholder="e.g. 978-971-123-456-7"
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={handleIsbnLookup}
                disabled={isbnLoading}
                title="Auto-fill from Open Library"
              >
                {isbnLoading
                  ? <Loader2 className="size-4 animate-spin" />
                  : <Search className="size-4" />}
              </Button>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Click the icon to auto-fill metadata from Open Library.
            </p>
            <FormMessage>{form.formState.errors.isbn?.message}</FormMessage>
          </FormField>

          <FormField>
            <FormLabel>ISSN</FormLabel>
            <Input {...form.register("issn")} placeholder="e.g. 1234-5678 (for serials)" />
          </FormField>

          <FormField>
            <FormLabel>Material Type</FormLabel>
            <Select {...form.register("material_type")}>
              <option value="">Select type</option>
              {MATERIAL_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </FormField>

          <FormField>
            <FormLabel>Language <span className="text-destructive">*</span></FormLabel>
            <Select {...form.register("language")}>
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </Select>
            <FormMessage>{form.formState.errors.language?.message}</FormMessage>
          </FormField>
        </CardContent>
      </Card>

      {/* ── Publication ────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Publication Details</CardTitle>
          <CardDescription>Publisher, edition, series, and year.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <FormField>
            <FormLabel>Publisher</FormLabel>
            <Select {...form.register("publisher_id")}>
              <option value="">Select publisher</option>
              {publishers.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </FormField>

          <FormField>
            <FormLabel>Publication Year</FormLabel>
            <Input
              type="number"
              {...form.register("publication_year")}
              placeholder="e.g. 2023"
              min={1400}
              max={2099}
            />
            <FormMessage>{form.formState.errors.publication_year?.message}</FormMessage>
          </FormField>

          <FormField>
            <FormLabel>Edition</FormLabel>
            <Input {...form.register("edition")} placeholder="e.g. 3rd, Rev. ed." />
          </FormField>

          <FormField>
            <FormLabel>Physical Description</FormLabel>
            <Input
              {...form.register("physical_description")}
              placeholder="e.g. xvi, 450 p. : ill. ; 28 cm."
            />
          </FormField>

          <FormField>
            <FormLabel>Series Title</FormLabel>
            <Input {...form.register("series_title")} placeholder="Series name (if applicable)" />
          </FormField>

          <FormField>
            <FormLabel>Series Number / Volume</FormLabel>
            <Input {...form.register("series_number")} placeholder="e.g. Vol. 3, No. 1" />
          </FormField>
        </CardContent>
      </Card>

      {/* ── Classification ─────────────────────────────── */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Classification</CardTitle>
          <CardDescription>Dewey class, category, and cover image.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <FormField>
            <FormLabel>DDC Class</FormLabel>
            <Input {...form.register("ddc_class")} placeholder="e.g. 519.5" />
          </FormField>

          <FormField>
            <FormLabel>Category</FormLabel>
            <Select {...form.register("category_id")}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>

          <FormField className="md:col-span-2">
            <FormLabel>Cover Image URL</FormLabel>
            <Input {...form.register("cover_image")} placeholder="https://..." />
          </FormField>
        </CardContent>
      </Card>

      {/* ── Authors & Subjects ─────────────────────────── */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Authors &amp; Subjects</CardTitle>
          <CardDescription>Assign authorship and subject headings.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Controller
            control={form.control}
            name="author_ids"
            render={({ field }) => (
              <FormField>
                <FormLabel>Authors</FormLabel>
                <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-3">
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {authors.map((author) => (
                      <label
                        key={author.id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-sm hover:bg-muted"
                      >
                        <input
                          type="checkbox"
                          className="accent-primary"
                          checked={(field.value || []).includes(author.id)}
                          onChange={(e) => {
                            const cur = field.value || [];
                            field.onChange(
                              e.target.checked
                                ? [...cur, author.id]
                                : cur.filter((id) => id !== author.id)
                            );
                          }}
                        />
                        <span className="truncate text-xs">{author.full_name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </FormField>
            )}
          />

          <Controller
            control={form.control}
            name="subject_ids"
            render={({ field }) => (
              <FormField>
                <FormLabel>Subject Headings</FormLabel>
                <div className="max-h-44 overflow-y-auto rounded-lg border border-border p-3">
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {subjects.map((subject) => (
                      <label
                        key={subject.id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-sm hover:bg-muted"
                      >
                        <input
                          type="checkbox"
                          className="accent-primary"
                          checked={(field.value || []).includes(subject.id)}
                          onChange={(e) => {
                            const cur = field.value || [];
                            field.onChange(
                              e.target.checked
                                ? [...cur, subject.id]
                                : cur.filter((id) => id !== subject.id)
                            );
                          }}
                        />
                        <span className="truncate text-xs">{subject.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </FormField>
            )}
          />
        </CardContent>
      </Card>

      {/* ── Description & Notes ────────────────────────── */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Description &amp; Notes</CardTitle>
          <CardDescription>Summary, general notes, and table of contents.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <FormField>
            <FormLabel>Summary / Description</FormLabel>
            <Textarea
              {...form.register("description")}
              rows={4}
              placeholder="Abstract or content summary."
            />
          </FormField>

          <FormField>
            <FormLabel>General Notes</FormLabel>
            <Textarea
              {...form.register("notes")}
              rows={2}
              placeholder="Bibliography notes, edition notes, etc."
            />
          </FormField>

          <FormField>
            <FormLabel>Table of Contents</FormLabel>
            <Textarea
              {...form.register("table_of_contents")}
              rows={3}
              placeholder="Chapter-level contents (optional)."
            />
          </FormField>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting} className="min-w-36">
          {isSubmitting
            ? <><Loader2 className="mr-2 size-4 animate-spin" /> Saving…</>
            : "Save Material"}
        </Button>
      </div>
    </form>
  );
}

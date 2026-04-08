import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { api, getErrorMessage } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { MaterialForm } from "@/components/shared/material-form";

const schema = z.object({
  title:                z.string().min(1, "Title is required."),
  subtitle:             z.string().optional().nullable(),
  edition:              z.string().optional().nullable(),
  isbn:                 z.string().optional().nullable(),
  issn:                 z.string().optional().nullable(),
  publication_year:     z.coerce.number().min(1400).max(2099).optional().nullable(),
  material_type:        z.string().optional().nullable(),
  ddc_class:            z.string().optional().nullable(),
  series_title:         z.string().optional().nullable(),
  series_number:        z.string().optional().nullable(),
  physical_description: z.string().optional().nullable(),
  category_id:          z.string().optional().nullable(),
  publisher_id:         z.string().optional().nullable(),
  language:             z.string().min(1, "Language is required."),
  description:          z.string().optional().nullable(),
  notes:                z.string().optional().nullable(),
  table_of_contents:    z.string().optional().nullable(),
  cover_image:          z.string().optional().nullable(),
  author_ids:           z.array(z.number()).default([]),
  subject_ids:          z.array(z.number()).default([]),
});

const defaultValues = {
  title: "", subtitle: "", edition: "", isbn: "", issn: "",
  publication_year: "", material_type: "Book",
  ddc_class: "", series_title: "", series_number: "",
  physical_description: "", category_id: "", publisher_id: "",
  language: "English", description: "", notes: "",
  table_of_contents: "", cover_image: "",
  author_ids: [], subject_ids: [],
};

export function CreateMaterialPage() {
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["material-form-options"],
    queryFn: async () => {
      const [categories, publishers, authors, subjects] = await Promise.all([
        api.get("/categories",  { params: { per_page: 200 } }),
        api.get("/publishers",  { params: { per_page: 200 } }),
        api.get("/authors",     { params: { per_page: 200 } }),
        api.get("/subjects",    { params: { per_page: 200 } }),
      ]);
      return {
        categories: categories.data.data,
        publishers: publishers.data.data,
        authors:    authors.data.data,
        subjects:   subjects.data.data,
      };
    },
  });

  const mutation = useMutation({
    mutationFn: (values) => api.post("/materials", values),
    onSuccess: (res) => {
      toast.success("Material created successfully.");
      navigate(`/admin/materials/${res.data.data.id}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bibliographic Records"
        title="Add New Material"
        description="Create a new catalog record with full metadata, classification, and authorship details."
      />

      <MaterialForm
        schema={schema}
        defaultValues={defaultValues}
        categories={data?.categories || []}
        publishers={data?.publishers || []}
        authors={data?.authors || []}
        subjects={data?.subjects || []}
        onSubmit={(values) => mutation.mutate(values)}
        isSubmitting={mutation.isPending}
      />
    </div>
  );
}

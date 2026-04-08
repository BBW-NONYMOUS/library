import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { useNavigate, useParams } from "react-router-dom";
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

export function EditMaterialPage() {
  const { materialId } = useParams();
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["edit-material", materialId],
    queryFn: async () => {
      const [material, categories, publishers, authors, subjects] = await Promise.all([
        api.get(`/materials/${materialId}`),
        api.get("/categories",  { params: { per_page: 200 } }),
        api.get("/publishers",  { params: { per_page: 200 } }),
        api.get("/authors",     { params: { per_page: 200 } }),
        api.get("/subjects",    { params: { per_page: 200 } }),
      ]);
      return {
        material:   material.data.data,
        categories: categories.data.data,
        publishers: publishers.data.data,
        authors:    authors.data.data,
        subjects:   subjects.data.data,
      };
    },
  });

  const mutation = useMutation({
    mutationFn: (values) => api.put(`/materials/${materialId}`, values),
    onSuccess: () => {
      toast.success("Material updated.");
      navigate(`/admin/materials/${materialId}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (!data?.material) return null;

  const m = data.material;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bibliographic Records"
        title="Edit Material"
        description="Revise descriptive metadata and controlled access points."
      />

      <MaterialForm
        schema={schema}
        defaultValues={{
          title:                m.title || "",
          subtitle:             m.subtitle || "",
          edition:              m.edition || "",
          isbn:                 m.isbn || "",
          issn:                 m.issn || "",
          publication_year:     m.publication_year || "",
          material_type:        m.material_type || "Book",
          ddc_class:            m.ddc_class || "",
          series_title:         m.series_title || "",
          series_number:        m.series_number || "",
          physical_description: m.physical_description || "",
          category_id:          m.category?.id ? String(m.category.id) : "",
          publisher_id:         m.publisher?.id ? String(m.publisher.id) : "",
          language:             m.language || "English",
          description:          m.description || "",
          notes:                m.notes || "",
          table_of_contents:    m.table_of_contents || "",
          cover_image:          m.cover_image || "",
          author_ids:           (m.authors || []).map((a) => a.id),
          subject_ids:          (m.subjects || []).map((s) => s.id),
        }}
        categories={data.categories || []}
        publishers={data.publishers || []}
        authors={data.authors || []}
        subjects={data.subjects || []}
        onSubmit={(values) => mutation.mutate(values)}
        isSubmitting={mutation.isPending}
      />
    </div>
  );
}

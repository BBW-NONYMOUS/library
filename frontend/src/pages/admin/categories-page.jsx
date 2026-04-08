import { z } from "zod";
import { EntityCrudPage } from "@/components/shared/entity-crud-page";

const schema = z.object({
  name: z.string().min(1, "Category name is required."),
  description: z.string().optional().nullable(),
});

export function CategoriesPage() {
  return (
    <EntityCrudPage
      title="Categories"
      description="Organize materials into high-level academic collection groupings."
      endpoint="/categories"
      queryKey="categories"
      schema={schema}
      defaultValues={{ name: "", description: "" }}
      fields={[
        { name: "name", label: "Category Name" },
        { name: "description", label: "Description", type: "textarea" },
      ]}
      columns={[
        { key: "name", label: "Category" },
        { key: "description", label: "Description" },
        { key: "materials_count", label: "Materials" },
      ]}
    />
  );
}

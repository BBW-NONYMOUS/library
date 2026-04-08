import { z } from "zod";
import { EntityCrudPage } from "@/components/shared/entity-crud-page";

const schema = z.object({
  first_name: z.string().min(1, "First name is required."),
  middle_name: z.string().optional().nullable(),
  last_name: z.string().min(1, "Last name is required."),
  suffix: z.string().optional().nullable(),
});

export function AuthorsPage() {
  return (
    <EntityCrudPage
      title="Authors"
      description="Maintain a clean authority file for personal and academic authors."
      endpoint="/authors"
      queryKey="authors"
      schema={schema}
      defaultValues={{ first_name: "", middle_name: "", last_name: "", suffix: "" }}
      fields={[
        { name: "first_name", label: "First Name" },
        { name: "middle_name", label: "Middle Name" },
        { name: "last_name", label: "Last Name" },
        { name: "suffix", label: "Suffix" },
      ]}
      columns={[
        { key: "full_name", label: "Author" },
        { key: "materials_count", label: "Materials" },
      ]}
    />
  );
}

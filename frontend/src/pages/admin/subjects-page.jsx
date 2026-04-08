import { z } from "zod";
import { EntityCrudPage } from "@/components/shared/entity-crud-page";

const schema = z.object({
  name: z.string().min(1, "Subject name is required."),
});

export function SubjectsPage() {
  return (
    <EntityCrudPage
      title="Subjects"
      description="Curate subject headings for stronger discovery and faceted search."
      endpoint="/subjects"
      queryKey="subjects"
      schema={schema}
      defaultValues={{ name: "" }}
      fields={[{ name: "name", label: "Subject Name" }]}
      columns={[
        { key: "name", label: "Subject" },
        { key: "materials_count", label: "Materials" },
      ]}
    />
  );
}

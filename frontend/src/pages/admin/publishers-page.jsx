import { z } from "zod";
import { EntityCrudPage } from "@/components/shared/entity-crud-page";

const schema = z.object({
  name: z.string().min(1, "Publisher name is required."),
  address: z.string().optional().nullable(),
});

export function PublishersPage() {
  return (
    <EntityCrudPage
      title="Publishers"
      description="Track publishing sources and imprints tied to the collection."
      endpoint="/publishers"
      queryKey="publishers"
      schema={schema}
      defaultValues={{ name: "", address: "" }}
      fields={[
        { name: "name", label: "Publisher Name" },
        { name: "address", label: "Address" },
      ]}
      columns={[
        { key: "name", label: "Publisher" },
        { key: "address", label: "Address" },
        { key: "materials_count", label: "Materials" },
      ]}
    />
  );
}

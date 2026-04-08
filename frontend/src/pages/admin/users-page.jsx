import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api-client";
import { Badge } from "@/components/ui/badge";
import { EntityCrudPage } from "@/components/shared/entity-crud-page";

const schema = z.object({
  first_name: z.string().min(1, "First name is required."),
  last_name: z.string().min(1, "Last name is required."),
  email: z.string().email("Valid email required."),
  password: z.string().min(8, "Password must be at least 8 characters.").or(z.literal("")),
  status: z.string().min(1, "Status is required."),
  roles: z.array(z.string()).default([]),
});

export function UsersPage() {
  const { data } = useQuery({
    queryKey: ["role-options"],
    queryFn: async () => (await api.get("/roles")).data.data,
  });

  return (
    <EntityCrudPage
      title="Users"
      description="Manage administrator, librarian, staff, and student accounts."
      endpoint="/users"
      queryKey="users"
      schema={schema}
      defaultValues={{
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        status: "active",
        roles: [],
      }}
      fields={[
        { name: "first_name", label: "First Name" },
        { name: "last_name", label: "Last Name" },
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Password", type: "password" },
        {
          name: "status",
          label: "Status",
          type: "select",
          options: [
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
          ],
        },
        {
          name: "roles",
          label: "Roles",
          type: "checkbox-group",
          options: (data?.roles || []).map((role) => ({
            label: role.name,
            value: role.name,
          })),
        },
      ]}
      columns={[
        { key: "full_name", label: "Name" },
        { key: "email", label: "Email" },
        {
          key: "roles",
          label: "Roles",
          render: (row) => (
            <div className="flex flex-wrap gap-2">
              {(row.roles || []).map((role) => (
                <Badge key={role}>{role}</Badge>
              ))}
            </div>
          ),
        },
        {
          key: "status",
          label: "Status",
          render: (row) => (
            <Badge variant={row.status === "active" ? "success" : "secondary"}>{row.status}</Badge>
          ),
        },
      ]}
    />
  );
}

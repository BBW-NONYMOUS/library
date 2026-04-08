import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const schema = z.object({
  name: z.string().min(1, "Role name is required."),
  permissions: z.array(z.string()).default([]),
});

export function RolesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      permissions: [],
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["roles"],
    queryFn: async () => (await api.get("/roles")).data.data,
  });

  const mutation = useMutation({
    mutationFn: async (values) => {
      if (editingRole) {
        return api.put(`/roles/${editingRole.id}`, values);
      }

      return api.post("/roles", values);
    },
    onSuccess: () => {
      toast.success(editingRole ? "Role updated." : "Role created.");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setOpen(false);
      setEditingRole(null);
      form.reset({ name: "", permissions: [] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => api.delete(`/roles/${id}`),
    onSuccess: () => {
      toast.success("Role deleted.");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const columns = useMemo(
    () => [
      { key: "name", label: "Role" },
      {
        key: "permissions",
        label: "Permissions",
        render: (row) => (
          <div className="flex flex-wrap gap-2">
            {(row.permissions || []).slice(0, 6).map((permission) => (
              <Badge key={permission} variant="secondary">
                {permission}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        key: "users_count",
        label: "Users",
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingRole(row);
                form.reset({
                  name: row.name,
                  permissions: row.permissions || [],
                });
                setOpen(true);
              }}
            >
              Edit
            </Button>
            <Button variant="ghost" size="sm" className="text-destructive" onClick={() => window.confirm("Delete this role?") && deleteMutation.mutate(row.id)}>
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [deleteMutation, form]
  );

  return (
    <>
      <PageHeader
        eyebrow="Access Control"
        title="Roles and Permissions"
        description="Define role-based access for cataloging, circulation, reporting, and settings."
        actions={
          <Button
            onClick={() => {
              setEditingRole(null);
              form.reset({ name: "", permissions: [] });
              setOpen(true);
            }}
          >
            Create Role
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-5">
          <DataTable columns={columns} rows={data?.roles || []} loading={isLoading} />
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRole ? "Edit Role" : "Create Role"}</DialogTitle>
            <DialogDescription>Assign a clear permission set for each staff type.</DialogDescription>
          </DialogHeader>

          <form className="grid gap-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            <FormField>
              <FormLabel>Role Name</FormLabel>
              <Input {...form.register("name")} />
              <FormMessage>{form.formState.errors.name?.message}</FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Permissions</FormLabel>
              <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto rounded-[var(--radius-md)] border border-border p-3 md:grid-cols-2">
                {(data?.permissions || []).map((permission) => {
                  const checked = (form.watch("permissions") || []).includes(permission);

                  return (
                    <label key={permission} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => {
                          const current = form.getValues("permissions") || [];
                          form.setValue(
                            "permissions",
                            event.target.checked
                              ? [...current, permission]
                              : current.filter((item) => item !== permission)
                          );
                        }}
                      />
                      {permission}
                    </label>
                  );
                })}
              </div>
            </FormField>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save Role"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, getErrorMessage } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { DataTable } from "@/components/shared/data-table";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { PageHeader } from "@/components/shared/page-header";

function renderField(field, form) {
  const error = form.formState.errors[field.name]?.message;
  const value = form.watch(field.name);

  if (field.type === "textarea") {
    return (
      <FormField key={field.name}>
        <FormLabel>{field.label}</FormLabel>
        <Textarea placeholder={field.placeholder} {...form.register(field.name)} />
        <FormMessage>{error}</FormMessage>
      </FormField>
    );
  }

  if (field.type === "select") {
    return (
      <FormField key={field.name}>
        <FormLabel>{field.label}</FormLabel>
        <select
          className="flex h-10 w-full rounded-[var(--radius-md)] border border-input bg-white px-3 py-2 text-sm"
          {...form.register(field.name)}
        >
          <option value="">{field.placeholder || "Select an option"}</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <FormMessage>{error}</FormMessage>
      </FormField>
    );
  }

  if (field.type === "checkbox-group") {
    return (
      <FormField key={field.name}>
        <FormLabel>{field.label}</FormLabel>
        <Controller
          control={form.control}
          name={field.name}
          render={({ field: controllerField }) => (
            <div className="grid grid-cols-1 gap-2 rounded-[var(--radius-md)] border border-border p-3">
              {field.options?.map((option) => {
                const checked = (controllerField.value || []).includes(option.value);

                return (
                  <label key={option.value} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        const current = controllerField.value || [];
                        if (event.target.checked) {
                          controllerField.onChange([...current, option.value]);
                          return;
                        }
                        controllerField.onChange(current.filter((item) => item !== option.value));
                      }}
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        />
        <FormMessage>{error}</FormMessage>
      </FormField>
    );
  }

  return (
    <FormField key={field.name}>
      <FormLabel>{field.label}</FormLabel>
      <Input type={field.type || "text"} placeholder={field.placeholder} {...form.register(field.name)} />
      {field.helper && value ? <p className="text-xs text-muted-foreground">{field.helper(value)}</p> : null}
      <FormMessage>{error}</FormMessage>
    </FormField>
  );
}

export function EntityCrudPage({
  title,
  description,
  endpoint,
  queryKey,
  schema,
  defaultValues,
  columns,
  fields,
  searchPlaceholder = "Search records",
  transformSubmit,
}) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { data, isLoading } = useQuery({
    queryKey: [queryKey, page, search],
    queryFn: async () => {
      const response = await api.get(endpoint, {
        params: { page, search },
      });
      return response.data;
    },
  });

  const rows = data?.data || [];
  const meta = data?.meta || {};

  const mutation = useMutation({
    mutationFn: async (values) => {
      const payload = transformSubmit ? transformSubmit(values) : values;

      if (editingRow) {
        return api.put(`${endpoint}/${editingRow.id}`, payload);
      }

      return api.post(endpoint, payload);
    },
    onSuccess: () => {
      toast.success(editingRow ? "Record updated." : "Record created.");
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      setOpen(false);
      setEditingRow(null);
      form.reset(defaultValues);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (rowId) => api.delete(`${endpoint}/${rowId}`),
    onSuccess: () => {
      toast.success("Record deleted.");
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const tableColumns = useMemo(
    () => [
      ...columns,
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                const normalized = { ...defaultValues, ...row };
                form.reset(normalized);
                setEditingRow(row);
                setOpen(true);
              }}
            >
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-destructive"
              onClick={() => {
                if (window.confirm("Delete this record?")) {
                  deleteMutation.mutate(row.id);
                }
              }}
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [columns, defaultValues, deleteMutation, form]
  );

  return (
    <>
      <PageHeader
        eyebrow="Admin Module"
        title={title}
        description={description}
        actions={
          <Button
            type="button"
            onClick={() => {
              form.reset(defaultValues);
              setEditingRow(null);
              setOpen(true);
            }}
          >
            <Plus className="size-4" />
            Add Record
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-5 pt-5">
          <div className="table-toolbar">
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="max-w-sm"
            />
            <p className="text-sm text-muted-foreground">{meta.total || rows.length} records</p>
          </div>

          <DataTable columns={tableColumns} rows={rows} loading={isLoading} />

          <Pagination
            currentPage={meta.current_page || 1}
            totalPages={meta.last_page || 1}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRow ? `Edit ${title}` : `Create ${title}`}</DialogTitle>
            <DialogDescription>
              Keep records clean and consistent for accurate catalog search and reporting.
            </DialogDescription>
          </DialogHeader>

          <form
            className="grid gap-4"
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
          >
            {fields.map((field) => renderField(field, form))}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : editingRow ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

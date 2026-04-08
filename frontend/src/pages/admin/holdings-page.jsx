import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { NavLink } from "react-router-dom";
import { api, getErrorMessage } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { HoldingStatusBadge } from "@/components/shared/holding-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { FormField, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const schema = z.object({
  material_id: z.string().min(1, "Material is required."),
  accession_number: z.string().min(1, "Accession number is required."),
  barcode: z.string().min(1, "Barcode is required."),
  call_number: z.string().min(1, "Call number is required."),
  copy_number: z.coerce.number().min(1, "Copy number is required."),
  shelf_location: z.string().optional().nullable(),
  acquisition_date: z.string().optional().nullable(),
  price: z.string().optional().nullable(),
  status: z.string().min(1, "Status is required."),
  remarks: z.string().optional().nullable(),
});

export function HoldingsPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      material_id: "",
      accession_number: "",
      barcode: "",
      call_number: "",
      copy_number: 1,
      shelf_location: "",
      acquisition_date: "",
      price: "",
      status: "available",
      remarks: "",
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["holdings"],
    queryFn: async () => (await api.get("/holdings")).data,
  });

  const { data: materials } = useQuery({
    queryKey: ["holding-material-options"],
    queryFn: async () => (await api.get("/materials", { params: { per_page: 100 } })).data.data,
  });

  const mutation = useMutation({
    mutationFn: async (values) => {
      if (editing) {
        return api.put(`/holdings/${editing.id}`, values);
      }

      return api.post("/holdings", values);
    },
    onSuccess: () => {
      toast.success(editing ? "Holding updated." : "Holding created.");
      queryClient.invalidateQueries({ queryKey: ["holdings"] });
      setOpen(false);
      setEditing(null);
      form.reset();
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => api.delete(`/holdings/${id}`),
    onSuccess: () => {
      toast.success("Holding deleted.");
      queryClient.invalidateQueries({ queryKey: ["holdings"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Physical Inventory"
        title="Holdings"
        description="Track copy-level records, accession numbers, and shelf availability."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              form.reset();
              setOpen(true);
            }}
          >
            Add Holding
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-5">
          <DataTable
            loading={isLoading}
            rows={data?.data || []}
            columns={[
              { key: "accession_number", label: "Accession" },
              { key: "material_title", label: "Material" },
              { key: "call_number", label: "Call Number" },
              { key: "shelf_location", label: "Shelf Location" },
              {
                key: "current_borrower",
                label: "Current Borrower",
                render: (row) => row.current_borrower_name || "-",
              },
              {
                key: "status",
                label: "Status",
                render: (row) => <HoldingStatusBadge status={row.status} />,
              },
              {
                key: "actions",
                label: "Actions",
                render: (row) => (
                  <div className="flex gap-2">
                    {row.status === "available" ? (
                      <Button size="sm" variant="outline" asChild>
                        <NavLink to={`/admin/borrow-transactions/borrow?holding_id=${row.id}`}>Borrow</NavLink>
                      </Button>
                    ) : null}
                    {(row.status === "borrowed" || row.status === "checked_out") && row.current_borrow_transaction_id ? (
                      <Button size="sm" variant="outline" asChild>
                        <NavLink to={`/admin/borrow-transactions/${row.current_borrow_transaction_id}/return`}>Return</NavLink>
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(row);
                        form.reset({
                          ...row,
                          material_id: String(row.material_id),
                        });
                        setOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => window.confirm("Delete this holding?") && deleteMutation.mutate(row.id)}
                    >
                      Delete
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </CardContent>
      </Card>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{editing ? "Edit Holding" : "Create Holding"}</DrawerTitle>
            <DrawerDescription>Maintain copy-level access and shelf control data.</DrawerDescription>
          </DrawerHeader>

          <form className="grid gap-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
            <FormField>
              <FormLabel>Material</FormLabel>
              <Select {...form.register("material_id")}>
                <option value="">Select material</option>
                {(materials || []).map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.title}
                  </option>
                ))}
              </Select>
              <FormMessage>{form.formState.errors.material_id?.message}</FormMessage>
            </FormField>

            {[
              ["accession_number", "Accession Number"],
              ["barcode", "Barcode"],
              ["call_number", "Call Number"],
              ["copy_number", "Copy Number"],
              ["shelf_location", "Shelf Location"],
              ["acquisition_date", "Acquisition Date"],
              ["price", "Price"],
              ["remarks", "Remarks"],
            ].map(([name, label]) => (
              <FormField key={name}>
                <FormLabel>{label}</FormLabel>
                <Input type={name === "acquisition_date" ? "date" : "text"} {...form.register(name)} />
                <FormMessage>{form.formState.errors[name]?.message}</FormMessage>
              </FormField>
            ))}

            <FormField>
              <FormLabel>Status</FormLabel>
              <Select {...form.register("status")}>
                {["available", "borrowed", "missing", "damaged", "under_processing"].map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll("_", " ")}
                  </option>
                ))}
              </Select>
            </FormField>

            <DrawerFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save Holding"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

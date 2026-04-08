import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { NavLink } from "react-router-dom";
import { api, getErrorMessage } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function MaterialsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["materials"],
    queryFn: async () => (await api.get("/materials")).data,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => api.delete(`/materials/${id}`),
    onSuccess: () => {
      toast.success("Material deleted.");
      queryClient.invalidateQueries({ queryKey: ["materials"] });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bibliographic Records"
        title="Materials"
        description="Manage titles, bibliographic metadata, and linked holdings."
        actions={
          <Button asChild>
            <NavLink to="/admin/materials/create">Create Material</NavLink>
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-5">
          <DataTable
            loading={isLoading}
            rows={data?.data || []}
            columns={[
              { key: "title", label: "Title" },
              {
                key: "authors",
                label: "Authors",
                render: (row) => row.authors?.map((author) => author.full_name).join(", ") || "No author",
              },
              {
                key: "category",
                label: "Category",
                render: (row) => row.category?.name || "Uncategorized",
              },
              {
                key: "availability",
                label: "Availability",
                render: (row) => (
                  <Badge variant={row.available_copies > 0 ? "success" : "secondary"}>
                    {row.available_copies}/{row.total_copies} available
                  </Badge>
                ),
              },
              {
                key: "actions",
                label: "Actions",
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <NavLink to={`/admin/materials/${row.id}`}>View</NavLink>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <NavLink to={`/admin/materials/${row.id}/edit`}>Edit</NavLink>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => window.confirm("Delete this material?") && deleteMutation.mutate(row.id)}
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
    </div>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/shared/data-table";
import { Pagination } from "@/components/ui/pagination";
import { formatDate } from "@/lib/utils";

export function ActivityLogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["activity-logs", page, search],
    queryFn: async () =>
      (await api.get("/activity-logs", { params: { page, search } })).data,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Audit Trail"
        title="Activity Logs"
        description="Track who changed what, where, and when across the system."
      />

      <Card>
        <CardContent className="space-y-5 pt-5">
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search activity descriptions"
            className="max-w-sm"
          />

          <DataTable
            loading={isLoading}
            rows={data?.data || []}
            columns={[
              { key: "module", label: "Module" },
              { key: "action", label: "Action" },
              { key: "description", label: "Description" },
              {
                key: "user",
                label: "User",
                render: (row) => row.user?.full_name || "System",
              },
              {
                key: "created_at",
                label: "Date",
                render: (row) => formatDate(row.created_at),
              },
            ]}
          />

          <Pagination
            currentPage={data?.meta?.current_page || 1}
            totalPages={data?.meta?.last_page || 1}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}

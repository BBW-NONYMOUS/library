import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NavLink } from "react-router-dom";
import { api } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { BorrowTransactionStatusBadge } from "@/components/shared/borrow-transaction-status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";

export function BorrowTransactionsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["borrow-transactions", page, search, status],
    queryFn: async () =>
      (await api.get("/borrow-transactions", {
        params: {
          page,
          search,
          status: status || undefined,
        },
      })).data,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Circulation"
        title="Borrow Transactions"
        description="Track active loans, overdue items, returns, and circulation history."
        actions={
          <Button asChild>
            <NavLink to="/admin/borrow-transactions/borrow">Borrow Book</NavLink>
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-5 pt-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search borrower, ID, accession, barcode, call number, or title"
              className="max-w-xl"
            />
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="w-full md:w-56"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="overdue">Overdue</option>
              <option value="returned">Returned</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>

          <DataTable
            loading={isLoading}
            rows={data?.data || []}
            columns={[
              {
                key: "borrower_name",
                label: "Borrower",
                render: (row) => (
                  <div>
                    <p className="font-medium">{row.borrower_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {row.borrower_id_number || row.borrower_email}
                    </p>
                  </div>
                ),
              },
              {
                key: "holding",
                label: "Holding",
                render: (row) => (
                  <div>
                    <p className="font-medium">{row.holding?.material_title || "Unknown material"}</p>
                    <p className="text-sm text-muted-foreground">
                      {row.holding?.accession_number} • {row.holding?.barcode}
                    </p>
                  </div>
                ),
              },
              {
                key: "dates",
                label: "Dates",
                render: (row) => (
                  <div>
                    <p className="text-sm">
                      {row.status === "pending" ? "Requested" : "Borrowed"}:{" "}
                      {formatDate(row.status === "pending" ? row.created_at : row.borrow_date)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {row.status === "pending"
                        ? `Preferred duration: ${row.loan_duration_days || "N/A"} days`
                        : `Due: ${formatDate(row.due_date)}`}
                    </p>
                  </div>
                ),
              },
              {
                key: "status",
                label: "Status",
                render: (row) => <BorrowTransactionStatusBadge status={row.status} />,
              },
              {
                key: "processed_by_staff",
                label: "Processed By",
                render: (row) => row.processed_by_staff?.full_name || (row.status === "pending" ? "Pending review" : "System"),
              },
              {
                key: "actions",
                label: "Actions",
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    {row.status === "pending" ? (
                      <Button variant="outline" size="sm" asChild>
                        <NavLink to={`/admin/borrow-transactions/borrow?request_id=${row.id}`}>Process</NavLink>
                      </Button>
                    ) : null}
                    {(row.status === "active" || row.status === "overdue") ? (
                      <Button variant="outline" size="sm" asChild>
                        <NavLink to={`/admin/borrow-transactions/${row.id}/return`}>Return</NavLink>
                      </Button>
                    ) : null}
                  </div>
                ),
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

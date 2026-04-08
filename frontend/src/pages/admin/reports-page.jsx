import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { BorrowTransactionStatusBadge } from "@/components/shared/borrow-transaction-status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

export function ReportsPage() {
  const [tab, setTab] = useState("inventory");
  const { data } = useQuery({
    queryKey: ["reports"],
    queryFn: async () => (await api.get("/reports")).data.data,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reporting"
        title="Reports"
        description="Review inventory, borrowing activity, missing and damaged items, and recent acquisitions."
      />

      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader>
            <CardDescription>Total Materials</CardDescription>
            <CardTitle>{formatNumber(data?.summary?.materials)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Holdings</CardDescription>
            <CardTitle>{formatNumber(data?.summary?.holdings)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Inventory Value</CardDescription>
            <CardTitle>{formatCurrency(data?.summary?.inventory_value)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Active Loans</CardDescription>
            <CardTitle>{formatNumber(data?.summary?.active_loans)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Overdue Loans</CardDescription>
            <CardTitle>{formatNumber(data?.summary?.overdue_loans)}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="borrowing">Borrowing</TabsTrigger>
          <TabsTrigger value="acquisitions">Recent Acquisitions</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <div className="grid gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.category_breakdown || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="materials" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.status_breakdown || []).map((row) => (
                  <div key={row.status} className="flex items-center justify-between rounded-[var(--radius-md)] border border-border p-3">
                    <p className="font-medium capitalize">{row.status.replaceAll("_", " ")}</p>
                    <p className="text-sm text-muted-foreground">{row.total} items</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="borrowing">
          <div className="grid gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Borrow Status Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.borrow_status_breakdown || []).map((row) => (
                  <div key={row.status} className="flex items-center justify-between rounded-[var(--radius-md)] border border-border p-3">
                    <BorrowTransactionStatusBadge status={row.status} />
                    <p className="text-sm text-muted-foreground">{row.total} transactions</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Overdue Books Report</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.overdue_books_report || []).map((transaction) => (
                  <div key={transaction.id} className="rounded-[var(--radius-md)] border border-border p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{transaction.holding?.material_title}</p>
                        <p className="text-sm text-muted-foreground">
                          {transaction.borrower_name} • Due {formatDate(transaction.due_date)}
                        </p>
                      </div>
                      <BorrowTransactionStatusBadge status={transaction.status} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Borrowed Books Report</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.borrowed_books_report || []).map((transaction) => (
                  <div key={transaction.id} className="rounded-[var(--radius-md)] border border-border p-3">
                    <p className="font-medium">{transaction.holding?.material_title}</p>
                    <p className="text-sm text-muted-foreground">
                      {transaction.borrower_name} • {transaction.holding?.accession_number}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Returned Books Report</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.returned_books_report || []).map((transaction) => (
                  <div key={transaction.id} className="rounded-[var(--radius-md)] border border-border p-3">
                    <p className="font-medium">{transaction.holding?.material_title}</p>
                    <p className="text-sm text-muted-foreground">
                      {transaction.borrower_name} • Returned {formatDate(transaction.return_date)}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="acquisitions">
          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader>
                <CardTitle>Recent Acquisitions</CardTitle>
                <CardDescription>Latest copy-level additions to the collection.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {(data?.recent_acquisitions || []).map((holding) => (
                  <div key={holding.id} className="rounded-[var(--radius-md)] border border-border p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{holding.material?.title || holding.material_title}</p>
                        <p className="text-sm text-muted-foreground">
                          {holding.accession_number} • {holding.call_number}
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground">{formatDate(holding.acquisition_date)}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Missing Items Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(data?.missing_items_report || []).map((holding) => (
                    <div key={holding.id} className="rounded-[var(--radius-md)] border border-border p-3">
                      <p className="font-medium">{holding.material_title}</p>
                      <p className="text-sm text-muted-foreground">{holding.accession_number}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Damaged Items Report</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(data?.damaged_items_report || []).map((holding) => (
                    <div key={holding.id} className="rounded-[var(--radius-md)] border border-border p-3">
                      <p className="font-medium">{holding.material_title}</p>
                      <p className="text-sm text-muted-foreground">{holding.accession_number}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

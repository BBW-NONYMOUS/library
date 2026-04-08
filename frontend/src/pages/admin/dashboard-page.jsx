import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  BookOpen,
  Boxes,
  PackageSearch,
  Repeat,
  ShieldAlert,
  TimerReset,
  TrendingUp,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { PageHeader } from "@/components/shared/page-header";
import { BorrowTransactionStatusBadge } from "@/components/shared/borrow-transaction-status-badge";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

const STATUS_COLORS = {
  available: "#22c55e",
  borrowed: "#f59e0b",
  missing: "#ef4444",
  damaged: "#f97316",
  under_processing: "#94a3b8",
  withdrawn: "#cbd5e1",
};

const TYPE_COLORS = [
  "#6366f1", "#3b82f6", "#06b6d4", "#10b981",
  "#f59e0b", "#f97316", "#ef4444", "#8b5cf6",
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2 shadow-lg text-xs">
      {label && <p className="mb-1 font-semibold text-foreground">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }}>
          {p.name}: <span className="font-medium">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

export function DashboardPage() {
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get("/dashboard")).data.data,
  });

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Monitor catalog growth, holdings condition, and operational activity in real time."
      />

      {/* Stat cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <StatCard title="Materials"    description="Bibliographic titles."          value={stats.total_materials}   icon={BookOpen} />
        <StatCard title="Holdings"     description="Physical copies accessioned."   value={stats.total_holdings}    icon={Boxes} />
        <StatCard title="Available"    description="Copies ready for use."          value={stats.available_items}   icon={PackageSearch} />
        <StatCard title="Borrowed"     description="Currently on loan."             value={stats.borrowed_items}    icon={Repeat} />
        <StatCard title="Overdue"      description="Past due date."                 value={stats.overdue_items}     icon={TimerReset} />
        <StatCard title="Missing"      description="Flagged as lost."               value={stats.missing_items}     icon={ShieldAlert} />
        <StatCard title="Damaged"      description="Requiring repair."              value={stats.damaged_items}     icon={AlertTriangle} />
      </div>

      {/* Row 2 — Trend + Pie */}
      <div className="grid gap-4 xl:grid-cols-3">
        {/* Acquisition trend */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" />
              <CardTitle>Acquisition Trend</CardTitle>
            </div>
            <CardDescription>Holdings added per month over the last 12 months.</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.acquisition_trend || []} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Copies added"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#trendGrad)"
                  dot={{ r: 3, fill: "#6366f1" }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Holdings by status — Pie */}
        <Card>
          <CardHeader>
            <CardTitle>Holdings by Status</CardTitle>
            <CardDescription>Current circulation health at a glance.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.holdings_by_status || []}
                    dataKey="total"
                    nameKey="status"
                    innerRadius={42}
                    outerRadius={70}
                    paddingAngle={2}
                  >
                    {(data?.holdings_by_status || []).map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || "#94a3b8"}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              {(data?.holdings_by_status || []).map((row) => (
                <div key={row.status} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="inline-block size-2.5 rounded-full"
                      style={{ background: STATUS_COLORS[row.status] || "#94a3b8" }}
                    />
                    <span className="capitalize text-muted-foreground">
                      {row.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  <span className="font-semibold text-foreground">{row.total}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3 — Category bar + Type bar */}
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Materials by Category</CardTitle>
            <CardDescription>Top collection areas by bibliographic volume.</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data?.materials_by_category || []}
                layout="vertical"
                margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" name="Titles" radius={[0, 6, 6, 0]}>
                  {(data?.materials_by_category || []).map((_, i) => (
                    <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Materials by Type</CardTitle>
            <CardDescription>Collection breakdown by material format.</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data?.holdings_by_type || []}
                margin={{ top: 0, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="type" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" name="Titles" radius={[6, 6, 0, 0]}>
                  {(data?.holdings_by_type || []).map((_, i) => (
                    <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 4 — Recent materials, active transactions, activity */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Recently Added</CardTitle>
            <CardDescription>Latest bibliographic records in the catalog.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {(data?.recent_materials || []).map((material) => (
              <div
                key={material.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{material.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {(material.authors || []).map((a) => a.full_name).join(", ") || "No author"}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0 text-[10px]">
                  {material.category?.name || "–"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Transactions</CardTitle>
            <CardDescription>Open circulation records needing follow-up.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {(data?.active_borrow_transactions || []).map((tx) => (
              <div key={tx.id} className="rounded-lg border border-border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {tx.holding?.material_title || "Unknown material"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {tx.borrower_name} · Due {formatDate(tx.due_date)}
                    </p>
                  </div>
                  <BorrowTransactionStatusBadge status={tx.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest administrative events across modules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {(data?.recent_activity_logs || []).map((log) => (
              <div key={log.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">
                      {log.description}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {log.user?.full_name || "System"} · {formatDate(log.created_at)}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-[10px] capitalize">
                    {log.action}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

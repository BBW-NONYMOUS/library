import { Badge } from "@/components/ui/badge";

const statusVariantMap = {
  pending: "secondary",
  active: "warning",
  returned: "success",
  overdue: "destructive",
  cancelled: "secondary",
};

export function BorrowTransactionStatusBadge({ status }) {
  return (
    <Badge variant={statusVariantMap[status] || "secondary"}>
      {status ? status.replaceAll("_", " ") : "unknown"}
    </Badge>
  );
}

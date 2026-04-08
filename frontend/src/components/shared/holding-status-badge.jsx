import { Badge } from "@/components/ui/badge";

const statusVariantMap = {
  available: "success",
  borrowed: "warning",
  checked_out: "warning",
  missing: "destructive",
  damaged: "destructive",
  under_processing: "secondary",
  processing: "secondary",
};

export function HoldingStatusBadge({ status }) {
  return (
    <Badge variant={statusVariantMap[status] || "secondary"}>
      {status ? status.replaceAll("_", " ") : "unknown"}
    </Badge>
  );
}

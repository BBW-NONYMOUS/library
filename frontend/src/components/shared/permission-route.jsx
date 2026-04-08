import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { adminNavigation } from "@/data/navigation";
import { getFirstAccessibleAdminPath, hasAnyPermission } from "@/lib/access";

export function PermissionRoute({ permissions, children }) {
  const { initialized, user } = useAuth();

  if (!initialized) {
    return null;
  }

  if (!hasAnyPermission(user, permissions)) {
    return <Navigate to={getFirstAccessibleAdminPath(user, adminNavigation)} replace />;
  }

  return children;
}

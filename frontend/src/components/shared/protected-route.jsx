import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { adminNavigation } from "@/data/navigation";
import { getFirstAccessibleAdminPath, hasAdminPortalAccess } from "@/lib/access";
import { Skeleton } from "@/components/ui/skeleton";

export function ProtectedRoute() {
  const { initialized, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="page-wrap flex min-h-screen items-center justify-center">
        <div className="surface-card flex w-full max-w-md flex-col gap-3 p-6">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (!hasAdminPortalAccess(user, adminNavigation)) {
    return <Navigate to={getFirstAccessibleAdminPath(user, adminNavigation)} replace />;
  }

  return <Outlet />;
}

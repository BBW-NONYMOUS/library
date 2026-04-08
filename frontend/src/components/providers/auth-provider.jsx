import { createContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, ensureCsrfCookie, getErrorMessage } from "@/lib/api-client";
import { hasAnyPermission, hasPermission } from "@/lib/access";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const response = await api.get("/auth/me");
        if (mounted) {
          setUser(response.data.data);
        }
      } catch (error) {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setInitialized(true);
        }
      }
    }

    loadSession();

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      initialized,
      isAuthenticated: Boolean(user),
      hasPermission: (permission) => hasPermission(user, permission),
      hasAnyPermission: (permissions) => hasAnyPermission(user, permissions),
      async login(values) {
        try {
          await ensureCsrfCookie();
          const response = await api.post("/auth/login", values);
          await ensureCsrfCookie();
          setUser(response.data.data);
          toast.success("Welcome back.");
          return response.data.data;
        } catch (error) {
          const message = getErrorMessage(error, "Login failed.");
          toast.error(message);
          throw error;
        }
      },
      async logout() {
        try {
          await ensureCsrfCookie();
          await api.post("/auth/logout");
          setUser(null);
          await ensureCsrfCookie();
          toast.success("You have been signed out.");
        } catch (error) {
          toast.error(getErrorMessage(error, "Logout failed."));
        }
      },
      refreshSession: async () => {
        const response = await api.get("/auth/me");
        setUser(response.data.data);
        return response.data.data;
      },
    }),
    [initialized, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

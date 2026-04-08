import {
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  UserCircle2,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import { adminNavigation } from "@/data/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { hasPermission } from "@/lib/access";
import { cn } from "@/lib/utils";

function NavGroup({ label, children }) {
  return (
    <div className="mb-1">
      <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/60">
        {label}
      </p>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  );
}

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const visibleNav = adminNavigation.filter((item) => hasPermission(user, item.permission));

  const grouped = [
    {
      label: "Overview",
      items: visibleNav.filter((i) => i.group === "overview"),
    },
    {
      label: "Catalog",
      items: visibleNav.filter((i) => i.group === "catalog"),
    },
    {
      label: "Circulation",
      items: visibleNav.filter((i) => i.group === "circulation"),
    },
    {
      label: "Administration",
      items: visibleNav.filter((i) => i.group === "admin"),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="app-shell flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-white transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary shadow-sm">
              <Library className="size-4.5 text-white" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
                LIS Admin
              </p>
              <p className="text-xs font-medium text-foreground">Library System</p>
            </div>
          </div>
          <button
            type="button"
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-4">
          {grouped.map((group) => (
            <NavGroup key={group.label} label={group.label}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact
                  ? pathname === item.to
                  : pathname === item.to || pathname.startsWith(item.to + "/");
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.exact}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-white shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground"
                      )}
                    />
                    <span className="truncate">{item.title}</span>
                  </NavLink>
                );
              })}
            </NavGroup>
          ))}
        </nav>

        {/* User footer */}
        <div className="border-t border-border p-3">
          <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-muted/60 px-3 py-2.5">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UserCircle2 className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                {user?.full_name || "User"}
              </p>
              <p className="truncate text-[10px] text-muted-foreground">
                {(user?.roles || []).join(", ") || "Staff"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => { setSidebarOpen(false); logout(); }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex min-h-screen flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-border bg-white/95 backdrop-blur-sm">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="size-8 lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="size-4" />
              </Button>
              <div className="hidden sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
                  Operations
                </p>
                <h1 className="text-sm font-semibold text-foreground">
                  Online Cataloging System
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 md:flex">
                <div className="flex size-7 items-center justify-center rounded-full bg-primary/10">
                  <UserCircle2 className="size-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-foreground">{user?.full_name || "User"}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {(user?.roles || []).join(", ") || "Staff"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

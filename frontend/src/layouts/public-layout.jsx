import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { BookOpen, Library, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinks = [
  { to: "/",               label: "Home",          end: true },
  { to: "/catalog",        label: "Catalog Search", end: true },
  { to: "/catalog/results",label: "Browse All",    end: false },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-shell">
      {/* ── Top bar ─────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-border/80 bg-white/95 backdrop-blur-sm">
        <div className="page-wrap flex items-center justify-between py-3">
          {/* Brand */}
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary shadow-sm">
              <Library className="size-4.5 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-primary">
                SKSU Library
              </p>
              <p className="text-sm font-semibold text-foreground">Online Catalog</p>
            </div>
          </NavLink>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                {label}
              </NavLink>
            ))}
            <div className="ml-2">
              <Button asChild size="sm">
                <NavLink to="/admin/login">Admin Login</NavLink>
              </Button>
            </div>
          </nav>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>

        {/* Mobile nav drawer */}
        {mobileOpen && (
          <div className="border-t border-border px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "rounded-lg px-3 py-2 text-sm font-medium",
                      isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
              <Button asChild size="sm" className="mt-2">
                <NavLink to="/admin/login" onClick={() => setMobileOpen(false)}>
                  Admin Login
                </NavLink>
              </Button>
            </nav>
          </div>
        )}
      </header>

      {/* ── Content ───────────────────────────────────── */}
      <main>
        <Outlet />
      </main>

      {/* ── Footer ────────────────────────────────────── */}
      <footer className="mt-16 border-t border-border bg-white">
        <div className="page-wrap py-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary">
                <BookOpen className="size-3.5 text-white" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                SKSU Library · Online Cataloging System
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              Sultan Kudarat State University · {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

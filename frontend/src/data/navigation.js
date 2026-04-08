import {
  BookMarked,
  ChartColumnBig,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Logs,
  Printer,
  Repeat,
  ShieldCheck,
  Tags,
  Users,
  BookUser,
  Building2,
} from "lucide-react";

export const adminNavigation = [
  // Overview
  {
    title: "Dashboard",
    to: "/admin",
    icon: LayoutDashboard,
    permission: "view dashboard",
    group: "overview",
    exact: true,
  },

  // Catalog
  {
    title: "Materials",
    to: "/admin/materials",
    icon: BookMarked,
    permission: "view materials",
    group: "catalog",
  },
  {
    title: "Holdings",
    to: "/admin/holdings",
    icon: ClipboardList,
    permission: "view holdings",
    group: "catalog",
  },
  {
    title: "Print Labels",
    to: "/admin/labels",
    icon: Printer,
    permission: "view holdings",
    group: "catalog",
  },
  {
    title: "Authors",
    to: "/admin/authors",
    icon: BookUser,
    permission: "view authors",
    group: "catalog",
  },
  {
    title: "Subjects",
    to: "/admin/subjects",
    icon: Tags,
    permission: "view subjects",
    group: "catalog",
  },
  {
    title: "Categories",
    to: "/admin/categories",
    icon: FolderKanban,
    permission: "view categories",
    group: "catalog",
  },
  {
    title: "Publishers",
    to: "/admin/publishers",
    icon: Building2,
    permission: "view publishers",
    group: "catalog",
  },

  // Circulation
  {
    title: "Borrow Transactions",
    to: "/admin/borrow-transactions",
    icon: Repeat,
    permission: "view borrow transactions",
    group: "circulation",
  },

  // Administration
  {
    title: "Reports",
    to: "/admin/reports",
    icon: ChartColumnBig,
    permission: "view reports",
    group: "admin",
  },
  {
    title: "Activity Logs",
    to: "/admin/activity-logs",
    icon: Logs,
    permission: "view activity logs",
    group: "admin",
  },
  {
    title: "Users",
    to: "/admin/users",
    icon: Users,
    permission: "view users",
    group: "admin",
  },
  {
    title: "Roles",
    to: "/admin/roles",
    icon: ShieldCheck,
    permission: "view roles",
    group: "admin",
  },
  {
    title: "Settings",
    to: "/admin/settings",
    icon: ShieldCheck,
    permission: "view settings",
    group: "admin",
  },
];

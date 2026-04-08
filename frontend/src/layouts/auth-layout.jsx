import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="app-shell flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden rounded-[2rem] border border-border bg-slate-950 p-10 text-white shadow-2xl lg:flex lg:flex-col lg:justify-between">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-sky-200">Academic Inventory</p>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight">
              Manage bibliographic records, holdings, and circulation visibility from one library dashboard.
            </h1>
            <p className="max-w-xl text-sm text-slate-300">
              Built for administrators, librarians, and staff who need fast catalog maintenance and clear availability data.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["Catalog Search", "Search by title, author, subject, ISBN, and call number."],
              ["Holdings", "Track shelf location, accession number, and item status."],
              ["Reports", "Monitor inventory status and recent acquisitions."],
              ["Roles", "Secure access with role and permission controls."],
            ].map(([title, description]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="font-semibold">{title}</p>
                <p className="mt-2 text-sm text-slate-300">{description}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="flex items-center justify-center">
          <Outlet />
        </section>
      </div>
    </div>
  );
}


import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PackagePlus,
  Truck,
  ShieldCheck,
  X,
  MapPinned,
} from "lucide-react";

const navigation = {
  customer: [
    { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { label: "Create order", path: "/orders/create", icon: PackagePlus },
  ],
  delivery_agent: [
    { label: "Overview", path: "/agent/dashboard", icon: LayoutDashboard },
  ],
  admin: [
    { label: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
  ],
};

const roleLabels = {
  customer: "Customer workspace",
  delivery_agent: "Delivery workspace",
  admin: "Administration",
};

export default function Sidebar({ user, open, onClose }) {
  const role = user?.role;
  const items = navigation[role] || [];

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.06] bg-dark-950 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[84px] items-center justify-between border-b border-white/[0.06] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 shadow-lg shadow-brand-500/20">
              <Truck size={22} className="text-white" />
            </div>

            <div>
              <p className="text-xl font-extrabold tracking-tight text-white">
                Swift<span className="text-brand-400">Drop</span>
              </p>
              <p className="text-[9px] font-bold tracking-[0.2em] text-slate-500">
                DELIVERY PLATFORM
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace */}
        <div className="px-5 pb-3 pt-8">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>

          <div className="rounded-xl border border-brand-500/10 bg-brand-500/[0.07] px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-400">
                <ShieldCheck size={18} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-200">
                  {roleLabels[role] || "Workspace"}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  SwiftDrop account
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-4 py-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Menu
          </p>

          {items.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-brand-500/15 text-brand-300"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-brand-400" />
                  )}

                  <Icon
                    size={19}
                    className={
                      isActive
                        ? "text-brand-400"
                        : "text-slate-500 group-hover:text-slate-300"
                    }
                  />

                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/[0.06] p-5">
          <div className="rounded-2xl border border-white/[0.06] bg-dark-800/70 p-4">
            <div className="flex items-center gap-2">
              <MapPinned size={16} className="text-brand-400" />
              <span className="text-xs font-semibold text-slate-200">
                Every delivery matters
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Track your operations and keep deliveries moving.
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] text-slate-600">
            © {new Date().getFullYear()} SwiftDrop
          </p>
        </div>
      </aside>
    </>
  );
}

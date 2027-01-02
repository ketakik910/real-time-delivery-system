
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PackagePlus,
  Truck,
  ClipboardList,
  MapPinned,
  X,
  PackageCheck,
  Boxes,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";

const navigation = {
  customer: [
    { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { label: "Create Order", path: "/orders/create", icon: PackagePlus },
  ],
  delivery_agent: [
    { label: "Overview", path: "/agent/dashboard", icon: LayoutDashboard },
  ],
  admin: [
    { label: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Orders", path: "/admin/orders", icon: Boxes },
    { label: "Agents", path: "/admin/agents", icon: Users },
  ],
};

const roleNames = {
  customer: "Customer workspace",
  delivery_agent: "Delivery workspace",
  admin: "Administration",
};

function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  // const location = useLocation();

  const role = user?.role || "customer";
  const links = navigation[role] || [];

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
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.06] bg-dark-900 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/[0.06] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
              <PackageCheck size={22} className="text-white" />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white">
                Swift<span className="text-brand-400">Drop</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Delivery platform
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-5 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>

          <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-300">
                {role === "admin" ? (
                  <ClipboardList size={18} />
                ) : role === "delivery_agent" ? (
                  <Truck size={18} />
                ) : (
                  <PackageCheck size={18} />
                )}
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-200">
                  {roleNames[role] || "Workspace"}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  SwiftDrop account
                </p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-5 pt-8">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Menu
          </p>

          <div className="space-y-1.5">
            {links.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path !== "/admin/orders"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-brand-500/15 text-brand-300 shadow-glow"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={19}
                        className={
                          isActive
                            ? "text-brand-400"
                            : "text-slate-500 group-hover:text-slate-300"
                        }
                      />
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="p-5">
          <div className="rounded-xl border border-brand-500/15 bg-gradient-to-br from-brand-500/10 to-transparent p-4">
            <div className="mb-2 flex items-center gap-2">
              <MapPinned size={16} className="text-brand-400" />
              <span className="text-xs font-semibold text-slate-200">
                SwiftDrop tracking
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Your delivery operations, organised in one place.
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] text-slate-600">
            SwiftDrop © 2027
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

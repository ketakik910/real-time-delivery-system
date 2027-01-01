
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, Bell, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "../../context/useAuth";

function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitles = {
    "/dashboard": "Customer Overview",
    "/orders/create": "Create New Order",
    "/agent/dashboard": "Delivery Overview",
    "/admin/dashboard": "Admin Overview",
  };

  const pageTitle =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith("/orders/")
      ? "Order Details"
      : location.pathname.startsWith("/agent/orders/")
        ? "Delivery Details"
        : location.pathname.startsWith("/admin/orders/")
          ? "Order Management"
          : "Dashboard");

  const displayName = user?.name || user?.email || "Account";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-white/[0.06] bg-dark-900/90 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 text-slate-300 transition hover:bg-white/[0.08] lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0">
          <p className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 sm:block">
            SwiftDrop workspace
          </p>
          <h2 className="truncate text-base font-bold text-white sm:mt-1 sm:text-lg">
            {pageTitle}
          </h2>
        </div>
      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-400 ring-2 ring-dark-900" />
        </button>

        <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white shadow-glow">
            {initial}
          </div>

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-[150px] truncate text-xs font-semibold text-slate-200">
              {displayName}
            </p>
            <p className="mt-0.5 text-[10px] capitalize text-slate-500">
              {user?.role?.replace("_", " ") || "User"}
            </p>
          </div>

          <ChevronDown
            size={15}
            className="hidden text-slate-500 sm:block"
          />
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="ml-1 rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 text-slate-400 transition hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;

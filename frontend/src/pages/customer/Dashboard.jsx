
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  PackageCheck,
  Truck,
  Clock3,
  Plus,
  ArrowUpRight,
  Search,
  MapPin,
  CalendarDays,
  ChevronRight,
  RefreshCw,
  Inbox,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import orderService from "../../services/orderService";

const STATUS_META = {
  placed: {
    label: "Order Placed",
    color: "text-amber-300",
    bg: "bg-amber-400/10",
    dot: "bg-amber-400",
  },
  assigned: {
    label: "Agent Assigned",
    color: "text-cyan-300",
    bg: "bg-cyan-400/10",
    dot: "bg-cyan-400",
  },
  picked_up: {
    label: "Picked Up",
    color: "text-blue-300",
    bg: "bg-blue-400/10",
    dot: "bg-blue-400",
  },
  in_transit: {
    label: "In Transit",
    color: "text-brand-300",
    bg: "bg-brand-400/10",
    dot: "bg-brand-400",
  },
  delivered: {
    label: "Delivered",
    color: "text-emerald-300",
    bg: "bg-emerald-400/10",
    dot: "bg-emerald-400",
  },
  cancelled: {
    label: "Cancelled",
    color: "text-red-300",
    bg: "bg-red-400/10",
    dot: "bg-red-400",
  },
};

const FILTERS = [
  { label: "All Orders", value: "all" },
  { label: "Active", value: "active" },
  { label: "Delivered", value: "delivered" },
];

const ACTIVE_STATUSES = [
  "placed",
  "assigned",
  "picked_up",
  "in_transit",
];

function getStatus(status) {
  return STATUS_META[status] || {
    label: status || "Unknown",
    color: "text-slate-300",
    bg: "bg-slate-400/10",
    dot: "bg-slate-400",
  };
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ title, value, subtitle, icon: Icon, accent }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-dark-800/80 p-5 shadow-panel transition duration-300 hover:-translate-y-1 hover:border-brand-500/30">
      <div
        className={`absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-[0.08] blur-2xl ${accent}`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon size={21} className="text-white" />
        </div>
      </div>
    </div>
  );
}

function OrderCard({ order, onClick }) {
  const status = getStatus(order.status);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-2xl border border-white/[0.06] bg-dark-800/70 p-5 text-left transition duration-300 hover:border-brand-500/30 hover:bg-dark-700/70"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-300">
            <Package size={21} />
          </div>

          <div>
            <p className="text-sm font-bold text-white">
              Order #{order._id?.slice(-6).toUpperCase() || "N/A"}
            </p>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <CalendarDays size={12} />
              {formatDate(order.createdAt)}
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold ${status.bg} ${status.color}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </div>

      <div className="my-5 grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 gap-3">
          <div className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-emerald-400" />

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Pickup location
            </p>

            <p className="mt-1 truncate text-sm text-slate-300">
              {order.pickupLocation?.address || "Not specified"}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 gap-3">
          <div className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-400" />

          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Drop location
            </p>

            <p className="mt-1 truncate text-sm text-slate-300">
              {order.dropLocation?.address || "Not specified"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
        <span className="text-xs text-slate-500">
          View delivery details
        </span>

        <span className="flex items-center gap-1 text-xs font-semibold text-brand-400 transition group-hover:gap-2">
          View Order
          <ArrowUpRight size={15} />
        </span>
      </div>
    </button>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  // Stable API fetching function.
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await orderService.getCustomerOrders({
        page: 1,
        limit: 10,
      });

      setOrders(result?.data?.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load your orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch orders when the component mounts.
  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await orderService.getCustomerOrders({
          page: 1,
          limit: 10,
        });

        if (isMounted) {
          setOrders(result?.data?.orders || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load your orders."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  // Derived order statistics.
  const activeOrders = useMemo(
    () =>
      orders.filter((order) =>
        ACTIVE_STATUSES.includes(order.status)
      ),
    [orders]
  );

  const deliveredOrders = useMemo(
    () =>
      orders.filter((order) => order.status === "delivered"),
    [orders]
  );

  const awaitingOrders = useMemo(
    () =>
      orders.filter((order) =>
        ["placed", "assigned"].includes(order.status)
      ),
    [orders]
  );

  // Search and filter orders.
  const filteredOrders = useMemo(() => {
    let result = orders;

    if (activeTab === "active") {
      result = activeOrders;
    } else if (activeTab === "delivered") {
      result = deliveredOrders;
    }

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((order) => {
        const id = order._id?.toLowerCase() || "";
        const pickup =
          order.pickupLocation?.address?.toLowerCase() || "";
        const drop =
          order.dropLocation?.address?.toLowerCase() || "";

        return (
          id.includes(query) ||
          pickup.includes(query) ||
          drop.includes(query)
        );
      });
    }

    return result;
  }, [
    orders,
    activeTab,
    activeOrders,
    deliveredOrders,
    search,
  ]);

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="animate-fade-in space-y-7">

      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-[#1E1B4B] via-[#171C3A] to-dark-800 p-6 shadow-glow sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-300/20 bg-brand-400/10 px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-200">
                Customer workspace
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
              Manage your deliveries, track your orders and stay updated
              on every step of your delivery journey.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/orders/create")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-900/30 transition hover:-translate-y-0.5 hover:bg-brand-400"
          >
            <Plus size={18} />
            Create New Order
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Orders Loaded"
          value={orders.length}
          subtitle="From your latest 10 orders"
          icon={Package}
          accent="bg-brand-500"
        />

        <StatCard
          title="Active Orders"
          value={activeOrders.length}
          subtitle="Currently in progress"
          icon={Truck}
          accent="bg-blue-500"
        />

        <StatCard
          title="Delivered"
          value={deliveredOrders.length}
          subtitle="Successfully completed"
          icon={PackageCheck}
          accent="bg-emerald-500"
        />

        <StatCard
          title="Awaiting Delivery"
          value={awaitingOrders.length}
          subtitle="Waiting for pickup"
          icon={Clock3}
          accent="bg-amber-500"
        />
      </section>

      {/* Orders section */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">
              Your Orders
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Keep track of your recent delivery activity.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/[0.08] bg-dark-800 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-brand-500/30 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Filters and search */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.06] bg-dark-800/50 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveTab(filter.value)}
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  activeTab === filter.value
                    ? "bg-brand-500 text-white shadow-lg shadow-brand-900/30"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {filter.label}

                {filter.value === "all" && (
                  <span className="ml-2 opacity-70">
                    {orders.length}
                  </span>
                )}

                {filter.value === "active" && (
                  <span className="ml-2 opacity-70">
                    {activeOrders.length}
                  </span>
                )}

                {filter.value === "delivered" && (
                  <span className="ml-2 opacity-70">
                    {deliveredOrders.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search orders or locations..."
              className="w-full rounded-xl border border-white/[0.07] bg-dark-900 py-2.5 pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500/50"
            />
          </div>
        </div>

        {/* Orders list */}
        {loading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-white/[0.06] bg-dark-800 p-5"
              >
                <div className="h-5 w-36 rounded bg-slate-700/60" />
                <div className="mt-6 h-4 w-full rounded bg-slate-700/40" />
                <div className="mt-3 h-4 w-3/4 rounded bg-slate-700/40" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
            <p className="text-sm text-red-300">{error}</p>

            <button
              type="button"
              onClick={fetchOrders}
              className="mt-4 rounded-xl bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20"
            >
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-dark-800/40 px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-300">
              <Inbox size={25} />
            </div>

            <h3 className="mt-4 text-base font-semibold text-white">
              No orders found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              {search
                ? "Try a different search term."
                : "Your delivery orders will appear here once you create one."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={() => navigate("/orders/create")}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-400"
              >
                <Plus size={15} />
                Create your first order
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onClick={() => navigate(`/orders/${order._id}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-white/[0.06] pt-5">
        <p className="text-xs text-slate-600">
          Showing up to 10 recent orders
        </p>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          <MapPin size={13} />
          SwiftDrop delivery
          <ChevronRight size={13} />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

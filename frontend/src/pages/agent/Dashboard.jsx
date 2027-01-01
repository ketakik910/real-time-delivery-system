
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  Clock3,
  CheckCircle2,
  MapPin,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  UserRound,
  Navigation,
  Zap,
  Bike,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import orderService from "../../services/orderService";

const STATUS_META = {
  placed: {
    label: "Awaiting Pickup",
    className: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  },
  assigned: {
    label: "Assigned",
    className: "border-blue-400/20 bg-blue-400/10 text-blue-300",
  },
  picked_up: {
    label: "Picked Up",
    className: "border-violet-400/20 bg-violet-400/10 text-violet-300",
  },
  in_transit: {
    label: "In Transit",
    className: "border-indigo-400/20 bg-indigo-400/10 text-indigo-300",
  },
  delivered: {
    label: "Delivered",
    className: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-rose-400/20 bg-rose-400/10 text-rose-300",
  },
};

const getStatus = (status) =>
  STATUS_META[status] || {
    label: status || "Unknown",
    className: "border-slate-500/20 bg-slate-500/10 text-slate-300",
  };

const FILTERS = ["active", "delivered", "all"];

function StatCard({ title, value, description, icon: Icon, accent }) {
  const accents = {
    indigo: "bg-indigo-500/10 text-indigo-300 ring-indigo-400/20",
    amber: "bg-amber-500/10 text-amber-300 ring-amber-400/20",
    emerald: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/20",
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#111827] p-5 shadow-panel transition-colors duration-200 hover:border-slate-700">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${accents[accent]}`}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function DeliveryCard({ order, onOpen }) {
  const status = getStatus(order.status);
  const awaitingPickup = order.status === "placed";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#111827] transition-colors duration-200 hover:border-indigo-400/30">
      {awaitingPickup && (
        <div className="flex items-center gap-2 border-b border-amber-400/15 bg-amber-400/[0.07] px-5 py-3 text-xs font-semibold text-amber-300">
          <Zap size={14} />
          Awaiting pickup — this delivery needs attention
        </div>
      )}

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
              <Package size={21} />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Delivery ID
              </p>
              <h3 className="mt-1 font-bold text-white">
                #{order.orderNumber || order._id?.slice(-6)?.toUpperCase()}
              </h3>
            </div>
          </div>

          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}
          >
            {status.label}
          </span>
        </div>

        {order.customer?.name && (
          <div className="mt-5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-slate-200">
              {order.customer.name[0]?.toUpperCase()}
            </div>

            <div>
              <p className="text-[11px] text-slate-500">Customer</p>
              <p className="text-sm font-medium text-slate-200">
                {order.customer.name}
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 rounded-xl border border-slate-800 bg-[#0B1120]/70 p-4">
          <div className="flex gap-3">
            <div className="flex flex-col items-center pt-1">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
              <span className="my-1.5 h-8 w-px border-l border-dashed border-slate-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-400 ring-4 ring-indigo-400/10" />
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                  Pickup location
                </p>
                <p className="mt-1 break-words text-sm leading-relaxed text-slate-200">
                  {order.pickupLocation?.address ||
                    "Pickup address unavailable"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                  Drop-off location
                </p>
                <p className="mt-1 break-words text-sm leading-relaxed text-slate-200">
                  {order.dropLocation?.address ||
                    "Drop-off address unavailable"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Navigation size={14} />
            Delivery route
          </div>

          <button
            onClick={onOpen}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/30 transition-all duration-200 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-[#111827]"
          >
            {awaitingPickup
              ? "Start Delivery"
              : order.status === "delivered"
              ? "View Summary"
              : "Manage Delivery"}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

function AgentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("active");
  const [isOnline, setIsOnline] = useState(true);

  // Initial data loading.
  // State is updated only after the asynchronous request completes.
  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      try {
        const result = await orderService.getAgentOrders({
          page: 1,
          limit: 20,
        });

        if (!cancelled) {
          setOrders(result.data.orders || []);
        }
      } catch (err) {
        console.error("Failed to load assigned orders:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Failed to load assigned deliveries."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh is triggered by a user interaction.
  const loadAssignedOrders = useCallback(async () => {
    try {
      setRefreshing(true);
      setError("");

      const result = await orderService.getAgentOrders({
        page: 1,
        limit: 20,
      });

      setOrders(result.data.orders || []);
    } catch (err) {
      console.error("Failed to refresh assigned orders:", err);

      setError(
        err.response?.data?.message ||
          "Failed to refresh assigned deliveries."
      );
    } finally {
      setRefreshing(false);
    }
  }, []);

  const activeOrders = orders.filter((order) =>
    ["placed", "assigned", "picked_up", "in_transit"].includes(order.status)
  );

  const deliveredOrders = orders.filter(
    (order) => order.status === "delivered"
  );

  const filteredOrders =
    activeTab === "active"
      ? activeOrders
      : activeTab === "delivered"
      ? deliveredOrders
      : orders;

  const firstName = user?.name?.split(" ")[0] || "Agent";

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-28 rounded-3xl border border-slate-800 bg-[#111827]" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 rounded-2xl border border-slate-800 bg-[#111827]"
            />
          ))}
        </div>

        <div className="h-64 rounded-3xl border border-slate-800 bg-[#111827]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-7 sm:px-6 lg:px-8">
      {/* Welcome header */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-400/15 bg-gradient-to-br from-[#171D3A] via-[#151B35] to-[#111827] p-6 shadow-glow sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-300/15 bg-indigo-400/10 px-3 py-1.5 text-xs font-semibold text-indigo-200">
              <Bike size={14} />
              Delivery workspace
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {firstName}
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              {activeOrders.length > 0
                ? `You currently have ${activeOrders.length} active ${
                    activeOrders.length === 1 ? "delivery" : "deliveries"
                  } to manage.`
                : "You're all caught up. Your next delivery assignment will appear here."}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-slate-700/70 bg-[#0B1120]/50 p-3 sm:self-center">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                isOnline
                  ? "bg-emerald-400/10 text-emerald-400"
                  : "bg-slate-700/60 text-slate-400"
              }`}
            >
              {isOnline ? <Wifi size={19} /> : <WifiOff size={19} />}
            </div>

            <div>
              <p className="text-xs text-slate-500">Display availability</p>
              <p
                className={`text-sm font-semibold ${
                  isOnline ? "text-emerald-400" : "text-slate-300"
                }`}
              >
                {isOnline ? "Online" : "Offline"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOnline((value) => !value)}
              aria-label={`Switch display availability to ${
                isOnline ? "offline" : "online"
              }`}
              className={`relative ml-2 h-6 w-11 rounded-full transition-colors ${
                isOnline ? "bg-emerald-500" : "bg-slate-600"
              }`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                  isOnline ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Assigned"
          value={orders.length}
          description="Orders in your current list"
          icon={Package}
          accent="indigo"
        />

        <StatCard
          title="Active Deliveries"
          value={activeOrders.length}
          description="Deliveries requiring attention"
          icon={Clock3}
          accent="amber"
        />

        <StatCard
          title="Successfully Delivered"
          value={deliveredOrders.length}
          description="Completed deliveries in this list"
          icon={CheckCircle2}
          accent="emerald"
        />
      </section>

      {/* Delivery list */}
      <section className="overflow-hidden rounded-3xl border border-slate-800/80 bg-[#111827] shadow-panel">
        <div className="flex flex-col gap-4 border-b border-slate-800 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              Assigned Deliveries
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review your orders and manage each delivery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-slate-700/70 bg-[#0B1120] p-1">
              {FILTERS.map((filter) => {
                const count =
                  filter === "active"
                    ? activeOrders.length
                    : filter === "delivered"
                    ? deliveredOrders.length
                    : orders.length;

                return (
                  <button
                    key={filter}
                    onClick={() => setActiveTab(filter)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                      activeTab === filter
                        ? "bg-indigo-500/15 text-indigo-300"
                        : "text-slate-500 hover:text-slate-200"
                    }`}
                  >
                    {filter}
                    <span className="ml-1.5 text-[10px] opacity-70">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={loadAssignedOrders}
              disabled={refreshing}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-700 bg-[#0B1120] px-3 text-xs font-semibold text-slate-300 transition-colors hover:border-indigo-400/40 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-6">
          {error && (
            <div className="flex flex-col gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm text-rose-300">
                <AlertCircle size={17} />
                {error}
              </div>

              <button
                onClick={loadAssignedOrders}
                className="text-left text-xs font-semibold text-rose-200 hover:text-white"
              >
                Try again
              </button>
            </div>
          )}

          {filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/60 text-slate-400">
                {activeTab === "delivered" ? (
                  <CheckCircle2 size={28} />
                ) : (
                  <Bike size={28} />
                )}
              </div>

              <h3 className="mt-5 text-base font-semibold text-white">
                No deliveries found
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                {activeTab === "active"
                  ? "You're all caught up. New active assignments will appear here."
                  : activeTab === "delivered"
                  ? "You don't have completed deliveries in this list yet."
                  : "There are no assigned deliveries to display."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {filteredOrders.map((order) => (
                <DeliveryCard
                  key={order._id}
                  order={order}
                  onOpen={() => navigate(`/agent/orders/${order._id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center justify-center gap-2 pb-2 text-xs text-slate-600">
        <UserRound size={13} />
        SwiftDrop Delivery Workspace
        <MapPin size={13} className="ml-1" />
      </div>
    </div>
  );
}

export default AgentDashboard;


import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  RefreshCw,
  Truck,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";

import orderService from "../../services/orderService";
import connectSocket from "../../services/socketService";
import AdminLiveMap from "../../components/admin/AdminLiveMap";

const STATUS_META = {
  placed: {
    label: "Placed",
    color: "text-amber-300",
    background: "bg-amber-400/10 border-amber-400/20",
  },
  picked_up: {
    label: "Picked up",
    color: "text-violet-300",
    background: "bg-violet-400/10 border-violet-400/20",
  },
  in_transit: {
    label: "In transit",
    color: "text-indigo-300",
    background: "bg-indigo-400/10 border-indigo-400/20",
  },
  delivered: {
    label: "Delivered",
    color: "text-emerald-300",
    background: "bg-emerald-400/10 border-emerald-400/20",
  },
  cancelled: {
    label: "Cancelled",
    color: "text-red-300",
    background: "bg-red-400/10 border-red-400/20",
  },
};

const getStatus = (status) =>
  STATUS_META[status] || {
    label: status || "Unknown",
    color: "text-slate-300",
    background: "bg-slate-400/10 border-slate-400/20",
  };

function StatCard({ title, value, description, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#111827] p-5 shadow-panel transition duration-200 hover:-translate-y-1 hover:border-indigo-400/30">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-xl border border-white/5 p-3 ${accent}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [liveLocations, setLiveLocations] = useState({});
  const [socketConnected, setSocketConnected] = useState(false);

  // Initial data loading.
  // State updates happen in promise callbacks, not synchronously in the effect.
  useEffect(() => {
    let cancelled = false;

    orderService
      .getAdminOrders({ page: 1, limit: 50 })
      .then((result) => {
        if (cancelled) return;

        setOrders(result?.data?.orders || []);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;

        console.error("Failed to load admin orders:", err);
        setError(
          err.response?.data?.message || "Unable to load orders. Please try again."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Manual refresh.
  const refreshOrders = useCallback(async () => {
    setRefreshing(true);
    setError("");

    try {
      const result = await orderService.getAdminOrders({
        page: 1,
        limit: 50,
      });

      setOrders(result?.data?.orders || []);
    } catch (err) {
      console.error("Failed to refresh admin orders:", err);
      setError(
        err.response?.data?.message || "Unable to refresh orders. Please try again."
      );
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Live delivery monitoring.
  useEffect(() => {
    let socket;

    const handleConnect = () => {
      setSocketConnected(true);
      socket.emit("join:admin-monitoring");
    };

    const handleJoined = (data) => {
      console.log("Joined admin monitoring:", data);
    };

    const handleLocationUpdate = (data) => {
      if (!data?.orderId) return;

      setLiveLocations((previous) => ({
        ...previous,
        [data.orderId]: data,
      }));
    };

    const handleConnectError = (err) => {
      console.error("Admin monitoring socket error:", err.message);
      setSocketConnected(false);
    };

    const handleDisconnect = () => {
      setSocketConnected(false);
    };

    try {
      socket = connectSocket();

      if (socket) {
        socket.on("connect", handleConnect);
        socket.on("admin:monitoring:joined", handleJoined);
        socket.on("admin:location:updated", handleLocationUpdate);
        socket.on("connect_error", handleConnectError);
        socket.on("disconnect", handleDisconnect);

        // The socket may already be connected when this page mounts.
        if (socket.connected) {
          handleConnect();
        }
      }
    } catch (err) {
      console.error("Failed to initialize admin monitoring:", err);
    }

    return () => {
      if (!socket) return;

      socket.off("connect", handleConnect);
      socket.off("admin:monitoring:joined", handleJoined);
      socket.off("admin:location:updated", handleLocationUpdate);
      socket.off("connect_error", handleConnectError);
      socket.off("disconnect", handleDisconnect);
      socket.disconnect();
    };
  }, []);

  // Dashboard statistics.
  const activeOrders = orders.filter((order) =>
    ["placed", "picked_up", "in_transit"].includes(order.status)
  );

  const deliveredOrders = orders.filter(
    (order) => order.status === "delivered"
  );

  const unassignedOrders = orders.filter(
    (order) =>
      !order.deliveryAgent &&
      !["delivered", "cancelled"].includes(order.status)
  );

  const visibleActiveOrders = activeOrders.slice(0, 5);

  if (loading) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#111827] px-6 py-5">
        <RefreshCw size={19} />
        <span className="text-sm font-medium text-slate-300">
          Loading dashboard...
        </span>
      </div>
    </div>
  );
}

  return (
    <div className="space-y-7 pb-8 text-slate-200">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
            <Activity size={14} />
            Operations overview
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Command Center
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor deliveries, track agents, and manage your operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
              socketConnected
                ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                : "border-amber-400/20 bg-amber-400/10 text-amber-300"
            }`}
          >
            {socketConnected ? <Wifi size={15} /> : <WifiOff size={15} />}
            {socketConnected ? "Live connection" : "Reconnecting"}
            <span
              className={`h-2 w-2 rounded-full ${
                socketConnected ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
          </div>

          <button
            type="button"
            onClick={refreshOrders}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-indigo-400/40 hover:bg-[#1E293B] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            Manage orders
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* Error message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-sm text-red-300">
            <AlertCircle size={19} />
            {error}
          </div>

          <button
            type="button"
            onClick={refreshOrders}
            className="text-left text-sm font-semibold text-red-200 hover:text-white"
          >
            Try again
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total orders"
          value={orders.length}
          description="Orders in the latest results"
          icon={Package}
          accent="bg-indigo-500/10 text-indigo-300"
        />

        <StatCard
          title="Active deliveries"
          value={activeOrders.length}
          description="Currently in progress"
          icon={Truck}
          accent="bg-blue-500/10 text-blue-300"
        />

        <StatCard
          title="Delivered"
          value={deliveredOrders.length}
          description="Successfully completed"
          icon={CheckCircle2}
          accent="bg-emerald-500/10 text-emerald-300"
        />

        <StatCard
          title="Unassigned"
          value={unassignedOrders.length}
          description="Waiting for an agent"
          icon={Users}
          accent="bg-amber-500/10 text-amber-300"
        />
      </section>

      {/* Unassigned orders notice */}
      {unassignedOrders.length > 0 && (
        <button
          type="button"
          onClick={() => navigate("/admin/orders")}
          className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-amber-400/20 bg-gradient-to-r from-amber-400/[0.09] to-[#111827] p-4 text-left transition hover:border-amber-400/40 sm:p-5"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-amber-400/10 p-3 text-amber-300">
              <AlertCircle size={22} />
            </div>

            <div>
              <p className="font-semibold text-white">
                {unassignedOrders.length}{" "}
                {unassignedOrders.length === 1 ? "order needs" : "orders need"}{" "}
                an agent
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Review unassigned deliveries in order management.
              </p>
            </div>
          </div>

          <ArrowRight
            size={19}
            className="shrink-0 text-amber-300 transition group-hover:translate-x-1"
          />
        </button>
      )}

      {/* Live monitoring map */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827] shadow-panel">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-300">
                <MapPin size={18} />
              </div>

              <h2 className="text-lg font-semibold text-white">
                Live delivery monitoring
              </h2>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Track active orders and available agent GPS updates.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span>
              <strong className="text-white">{activeOrders.length}</strong>{" "}
              active
            </span>

            <span className="h-1 w-1 rounded-full bg-slate-600" />

            <span>
              <strong className="text-white">
                {
                  activeOrders.filter((order) => liveLocations[order._id])
                    .length
                }
              </strong>{" "}
              with GPS
            </span>
          </div>
        </div>

        {activeOrders.length === 0 ? (
          <div className="flex min-h-[340px] flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl border border-white/[0.06] bg-[#1E293B] p-5 text-slate-400">
              <Truck size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-white">
              No active deliveries
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              When orders are placed, picked up, or in transit, they will appear
              here for live monitoring.
            </p>
          </div>
        ) : (
          <div className="p-3 sm:p-5">
            <div className="h-[360px] overflow-hidden rounded-xl border border-white/[0.06] bg-[#0B1120] sm:h-[460px]">
              <AdminLiveMap
                orders={activeOrders}
                liveLocations={liveLocations}
              />
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">
                  Active delivery overview
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Select an order to view its full details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/admin/orders")}
                className="flex items-center gap-2 text-sm font-semibold text-indigo-300 transition hover:text-indigo-200"
              >
                View all orders
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Compact active deliveries */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827] shadow-panel">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Active deliveries
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              A quick view of your current delivery activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="flex items-center gap-2 text-sm font-semibold text-indigo-300 transition hover:text-indigo-200"
          >
            All orders
            <ArrowRight size={15} />
          </button>
        </div>

        {visibleActiveOrders.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Clock3 className="mx-auto text-slate-500" size={26} />
            <p className="mt-3 text-sm font-medium text-slate-300">
              Nothing in progress
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Active deliveries will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {visibleActiveOrders.map((order) => {
              const status = getStatus(order.status);
              const location = liveLocations[order._id];

              return (
                <button
                  key={order._id}
                  type="button"
                  onClick={() => navigate(`/admin/orders/${order._id}`)}
                  className="group flex w-full flex-col gap-3 px-5 py-4 text-left transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/10 bg-indigo-500/10 text-indigo-300">
                      <Package size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        #{order.orderNumber}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {order.customer?.name || "Unknown customer"}
                        {" · "}
                        {order.deliveryAgent?.name || "No agent assigned"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${status.color} ${status.background}`}
                    >
                      {status.label}
                    </span>

                    <span className="flex min-w-[105px] items-center gap-2 text-xs text-slate-400">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          location ? "bg-emerald-400" : "bg-slate-600"
                        }`}
                      />
                      {location ? "GPS available" : "Waiting for GPS"}
                    </span>

                    <ArrowRight
                      size={16}
                      className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-indigo-300"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {activeOrders.length > 5 && (
          <div className="border-t border-white/[0.06] px-5 py-4 text-center sm:px-6">
            <button
              type="button"
              onClick={() => navigate("/admin/orders")}
              className="text-sm font-semibold text-indigo-300 hover:text-indigo-200"
            >
              View {activeOrders.length - 5} more active orders
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;

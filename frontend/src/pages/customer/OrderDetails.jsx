
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  UserRound,
  Bike,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  Navigation,
  Copy,
  Clock3,
  Radio,
  WifiOff,
  CalendarDays,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import orderService from "../../services/orderService";
import connectSocket from "../../services/socketService";
import LiveTrackingMap from "../../components/customer/LiveTrackingMap";

const STATUS_META = {
  placed: {
    label: "Order Placed",
    color: "#F59E0B",
    icon: Package,
    step: 1,
  },
  assigned: {
    label: "Agent Assigned",
    color: "#60A5FA",
    icon: UserRound,
    step: 2,
  },
  picked_up: {
    label: "Picked Up",
    color: "#A78BFA",
    icon: Bike,
    step: 3,
  },
  in_transit: {
    label: "In Transit",
    color: "#818CF8",
    icon: Truck,
    step: 4,
  },
  delivered: {
    label: "Delivered",
    color: "#34D399",
    icon: CheckCircle2,
    step: 5,
  },
  cancelled: {
    label: "Cancelled",
    color: "#F87171",
    icon: XCircle,
    step: 0,
  },
};

const STATUS_FLOW = [
  "placed",
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
];

const getStatus = (status) =>
  STATUS_META[status] || {
    label: status || "Unknown",
    color: "#94A3B8",
    icon: Package,
    step: 0,
  };

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleString();
};

const formatTime = (date) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not available";
  }

  return parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

function SectionHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-500/10 text-indigo-300">
          <Icon size={19} />
        </div>

        <div>
          <h2 className="text-base font-bold text-white">{title}</h2>

          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {action}
    </div>
  );
}

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);
  const [latestLocation, setLatestLocation] = useState(null);

  const [requestState, setRequestState] = useState({
    id: null,
    status: "loading",
    error: "",
  });

  const [isLive, setIsLive] = useState(false);
  const [copied, setCopied] = useState(false);

  // Derived loading and error states.
  const loading =
    requestState.id !== id ||
    requestState.status === "loading";

  const error =
    requestState.id === id &&
    requestState.status === "error"
      ? requestState.error
      : "";

  // Load order information.
  useEffect(() => {
    let isMounted = true;

    const loadOrder = async () => {
      try {
        const [
          orderResult,
          historyResult,
          locationResult,
        ] = await Promise.all([
          orderService.getCustomerOrderById(id),
          orderService.getOrderStatusHistory(id),
          orderService.getLatestOrderLocation(id),
        ]);

        if (!isMounted) return;

        setOrder(orderResult.data.order);

        setStatusHistory(
          historyResult.data.statusHistory || []
        );

        setLatestLocation(
          locationResult.data.location || null
        );

        setRequestState({
          id,
          status: "success",
          error: "",
        });
      } catch (err) {
        console.error("Failed to load order:", err);

        if (!isMounted) return;

        setRequestState({
          id,
          status: "error",
          error:
            err.response?.data?.message ||
            "Failed to load order details.",
        });
      }
    };

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Socket.IO live tracking.
  useEffect(() => {
    let socket;

    const handleConnect = () => {
      console.log("Connected to Socket.IO:", socket.id);

      setIsLive(true);

      socket.emit("join:order", {
        orderId: id,
      });
    };

    const handleJoined = (data) => {
      console.log("Joined order room:", data);
    };

    const handleLocationUpdated = (data) => {
      console.log("Live location received:", data);

      setLatestLocation({
        latitude: data.latitude,
        longitude: data.longitude,
        timestamp: data.timestamp,
      });
    };

    const handleOrderError = (data) => {
      console.error("Order socket error:", data);
    };

    const handleConnectError = (err) => {
      console.error(
        "Socket connection error:",
        err.message
      );

      setIsLive(false);
    };

    const handleDisconnect = () => {
      setIsLive(false);
    };

    try {
      socket = connectSocket();

      socket.on("connect", handleConnect);
      socket.on("order:joined", handleJoined);
      socket.on(
        "location:updated",
        handleLocationUpdated
      );
      socket.on("order:error", handleOrderError);
      socket.on(
        "connect_error",
        handleConnectError
      );
      socket.on("disconnect", handleDisconnect);

      // Handle an already-connected socket.
      if (socket.connected) {
        queueMicrotask(() => {
          setIsLive(true);
        });

        socket.emit("join:order", {
          orderId: id,
        });
      }
    } catch (err) {
      console.error(
        "Failed to initialize socket:",
        err
      );
    }

    return () => {
      if (!socket) return;

      socket.off("connect", handleConnect);
      socket.off("order:joined", handleJoined);
      socket.off(
        "location:updated",
        handleLocationUpdated
      );
      socket.off("order:error", handleOrderError);
      socket.off(
        "connect_error",
        handleConnectError
      );
      socket.off("disconnect", handleDisconnect);

      // Keep shared socket connections alive.
    };
  }, [id]);

  // Copy coordinates.
  const copyCoords = async (lat, lng) => {
    try {
      await navigator.clipboard.writeText(
        `${lat}, ${lng}`
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch (err) {
      console.error(
        "Could not copy coordinates:",
        err
      );
    }
  };

  // Loading state.
 
  // Clean, static loading state.
  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[#0B1120] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">

          {/* Back navigation placeholder */}
          <div className="h-9 w-40 rounded-xl border border-slate-800 bg-[#111827]" />

          {/* Order header placeholder */}
          <div className="rounded-3xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 shrink-0 rounded-2xl bg-slate-800" />

              <div className="flex-1 space-y-3">
                <div className="h-3 w-32 rounded bg-slate-800" />
                <div className="h-7 w-52 max-w-full rounded-lg bg-slate-800" />
                <div className="h-3 w-40 rounded bg-slate-800" />
              </div>
            </div>
          </div>

          {/* Progress placeholder */}
          <div className="rounded-3xl border border-slate-800 bg-[#111827] p-6 sm:p-7">
            <div className="mb-8 h-5 w-44 rounded bg-slate-800" />

            <div className="flex justify-between gap-3">
              {[1, 2, 3, 4, 5].map((item) => (
                <div key={item} className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 rounded-full border border-slate-700 bg-[#1E293B]" />
                  <div className="h-2 w-12 max-w-full rounded bg-slate-800" />
                </div>
              ))}
            </div>
          </div>

          {/* Map placeholder */}
          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#111827]">
            <div className="border-b border-slate-800 p-6">
              <div className="h-5 w-36 rounded bg-slate-800" />
              <div className="mt-3 h-3 w-56 max-w-full rounded bg-slate-800" />
            </div>

            <div className="m-3 h-[320px] rounded-2xl border border-slate-800 bg-[#0D1525] sm:h-[420px]" />
          </div>

          {/* Details placeholders */}
          <div className="grid gap-6 lg:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="rounded-3xl border border-slate-800 bg-[#111827] p-6"
              >
                <div className="mb-6 h-5 w-40 rounded bg-slate-800" />
                <div className="space-y-4">
                  <div className="h-16 rounded-2xl bg-[#0D1525]" />
                  <div className="h-16 rounded-2xl bg-[#0D1525]" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    );
  }


  // Error state.
  if (error || !order) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[#0B1120] px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#111827] p-8 text-center shadow-2xl">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10 text-red-400">
            <AlertCircle size={30} />
          </div>

          <h2 className="text-xl font-bold text-white">
            {error
              ? "Something went wrong"
              : "Order not found"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            {error ||
              "We couldn't find the requested order."}
          </p>

          <button
            onClick={() => navigate("/dashboard")}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const status = getStatus(order.status);
  const StatusIcon = status.icon;
  const currentStep = status.step;

  const isTerminal =
    order.status === "delivered" ||
    order.status === "cancelled";

  const pickup = order.pickupLocation || {};
  const drop = order.dropLocation || {};
  const agent = order.deliveryAgent;

  return (
    <div className="min-h-screen bg-[#0B1120] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Back navigation */}
        <button
          onClick={() => navigate("/dashboard")}
          className="group inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#111827] transition group-hover:border-indigo-400/50 group-hover:text-indigo-300">
            <ArrowLeft size={16} />
          </span>

          Back to Dashboard
        </button>

        {/* Order status hero */}
        <section
          className="relative overflow-hidden rounded-3xl border bg-[#111827] p-6 shadow-2xl sm:p-8"
          style={{
            borderColor: `${status.color}45`,
            background: `linear-gradient(120deg, ${status.color}12 0%, #111827 55%, #111827 100%)`,
          }}
        >
          <div
            className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full blur-3xl"
            style={{
              background: `${status.color}15`,
            }}
          />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  background: `${status.color}20`,
                  color: status.color,
                }}
              >
                <StatusIcon size={28} />
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    SwiftDrop Order
                  </span>

                  <span className="rounded-md border border-slate-700 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-400">
                    #{order.orderNumber || id}
                  </span>
                </div>

                <h1
                  className="text-2xl font-extrabold tracking-tight sm:text-3xl"
                  style={{ color: status.color }}
                >
                  {status.label}
                </h1>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                  <CalendarDays size={15} />
                  Placed {formatDate(order.createdAt)}
                </p>
              </div>
            </div>

            {!isTerminal && (
              <div
                className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                  isLive
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                    : "border-amber-400/20 bg-amber-400/10 text-amber-300"
                }`}
              >
                {isLive ? (
                  <Radio
                    size={15}
                    className="animate-pulse"
                  />
                ) : (
                  <WifiOff size={15} />
                )}

                <span>
                  {isLive
                    ? "Live tracking connected"
                    : "Connecting to live tracking..."}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Delivery progress */}
        {order.status !== "cancelled" && (
          <section className="rounded-3xl border border-slate-800 bg-[#111827] p-5 shadow-panel sm:p-7">
            <div className="mb-7 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-white">
                  Delivery Progress
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Follow your order from pickup to delivery.
                </p>
              </div>

              <span className="rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
                Step {currentStep} of 5
              </span>
            </div>

            <div className="relative">
              <div className="absolute left-[10%] right-[10%] top-5 h-1 rounded-full bg-slate-700" />

              <div
                className="absolute left-[10%] top-5 h-1 rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-500"
                style={{
                  width: `${Math.max(
                    0,
                    ((currentStep - 1) / 4) * 80
                  )}%`,
                }}
              />

              <div className="relative grid grid-cols-5">
                {STATUS_FLOW.map((key, index) => {
                  const meta = getStatus(key);
                  const Icon = meta.icon;
                  const isDone =
                    currentStep >= meta.step;
                  const isCurrent =
                    currentStep === meta.step;

                  return (
                    <div
                      key={key}
                      className="flex min-w-0 flex-col items-center text-center"
                    >
                      <div
                        className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                          isDone
                            ? "border-indigo-400 bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                            : "border-slate-700 bg-[#1E293B] text-slate-500"
                        } ${
                          isCurrent
                            ? "ring-4 ring-indigo-500/15"
                            : ""
                        }`}
                      >
                        {isDone ? (
                          <Icon size={17} />
                        ) : (
                          <span className="text-xs font-bold">
                            {index + 1}
                          </span>
                        )}
                      </div>

                      <span
                        className={`mt-3 max-w-[75px] text-[10px] font-semibold leading-4 sm:max-w-none sm:text-xs ${
                          isCurrent
                            ? "text-indigo-300"
                            : isDone
                              ? "text-slate-300"
                              : "text-slate-600"
                        }`}
                      >
                        {meta.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {order.status === "delivered" && (
              <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/5 p-3 text-sm text-emerald-300">
                <CheckCircle2 size={17} />
                Your order has been successfully delivered.
              </div>
            )}
          </section>
        )}

        {/* Live tracking map */}
        <section className="overflow-hidden rounded-3xl border border-slate-800 bg-[#111827] shadow-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-5 sm:px-7">
            <SectionHeader
              icon={Navigation}
              title="Live Tracking"
              subtitle="View the latest available delivery-agent location"
              action={
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock3 size={14} />
                  Updated {formatTime(latestLocation?.timestamp)}
                </div>
              }
            />
          </div>

          <div className="min-h-[300px] bg-[#0F172A] p-2 sm:p-3">
            <div className="h-[320px] overflow-hidden rounded-2xl sm:h-[420px]">
              <LiveTrackingMap
                pickupLocation={order.pickupLocation}
                dropLocation={order.dropLocation}
                agentLocation={latestLocation}
              />
            </div>
          </div>

          {latestLocation ? (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap gap-6">
                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Latitude
                  </p>

                  <p className="font-mono text-sm text-slate-200">
                    {Number(
                      latestLocation.latitude
                    ).toFixed(5)}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Longitude
                  </p>

                  <p className="font-mono text-sm text-slate-200">
                    {Number(
                      latestLocation.longitude
                    ).toFixed(5)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  copyCoords(
                    latestLocation.latitude,
                    latestLocation.longitude
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-indigo-400/40 hover:bg-indigo-500/10 hover:text-indigo-300"
              >
                <Copy size={14} />
                {copied
                  ? "Copied!"
                  : "Copy coordinates"}
              </button>
            </div>
          ) : (
            <div className="border-t border-slate-800 px-5 py-4 text-xs text-slate-500 sm:px-7">
              The latest agent location is not available yet.
              It will appear here when a location update is received.
            </div>
          )}
        </section>

        {/* Route and delivery agent */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Route details */}
          <section className="rounded-3xl border border-slate-800 bg-[#111827] p-5 shadow-panel sm:p-7">
            <SectionHeader
              icon={MapPin}
              title="Delivery Route"
              subtitle="Pickup and drop-off information"
            />

            <div className="space-y-1">
              <div className="flex gap-4 rounded-2xl border border-slate-800 bg-[#0D1525] p-4">
                <div className="flex flex-col items-center">
                  <span className="mt-1 h-3 w-3 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />
                  <span className="mt-2 h-12 border-l border-dashed border-slate-700" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                    Pickup location
                  </p>

                  <p className="mt-2 break-words text-sm font-semibold leading-6 text-white">
                    {pickup.address ||
                      "Pickup address unavailable"}
                  </p>

                  <p className="mt-2 font-mono text-[11px] text-slate-500">
                    {pickup.latitude}, {pickup.longitude}
                  </p>
                </div>
              </div>

              <div className="flex gap-4 rounded-2xl border border-slate-800 bg-[#0D1525] p-4">
                <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-rose-400 ring-4 ring-rose-400/10" />

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-rose-400">
                    Drop-off location
                  </p>

                  <p className="mt-2 break-words text-sm font-semibold leading-6 text-white">
                    {drop.address ||
                      "Drop-off address unavailable"}
                  </p>

                  <p className="mt-2 font-mono text-[11px] text-slate-500">
                    {drop.latitude}, {drop.longitude}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Delivery agent */}
          <section className="rounded-3xl border border-slate-800 bg-[#111827] p-5 shadow-panel sm:p-7">
            <SectionHeader
              icon={Bike}
              title="Delivery Agent"
              subtitle="Your assigned delivery professional"
            />

            {agent ? (
              <div className="rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/10 to-violet-500/5 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/15 text-xl font-extrabold text-indigo-300">
                    {agent.name?.[0]?.toUpperCase() || "A"}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-white">
                      {agent.name || "Delivery Agent"}
                    </h3>

                    <p className="mt-1 truncate text-xs text-slate-400">
                      {agent.email || "Email unavailable"}
                    </p>

                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Assigned to your order
                    </span>
                  </div>
                </div>

                {agent.phone && (
                  <a
                    href={`tel:${agent.phone}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-600/15 px-4 py-3 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-600/25"
                  >
                    Contact delivery agent
                  </a>
                )}
              </div>
            ) : (
              <div className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-[#0D1525] px-5 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                  <RefreshCw size={22} />
                </div>

                <h3 className="text-sm font-semibold text-slate-200">
                  Waiting for assignment
                </h3>

                <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                  A delivery agent has not been assigned to this
                  order yet. Agent details will appear here once
                  assigned.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Status timeline */}
        <section className="rounded-3xl border border-slate-800 bg-[#111827] p-5 shadow-panel sm:p-7">
          <SectionHeader
            icon={Clock3}
            title="Status Timeline"
            subtitle="A history of your order updates"
          />

          {statusHistory.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0D1525] p-8 text-center">
              <Clock3
                className="mx-auto mb-3 text-slate-600"
                size={25}
              />

              <p className="text-sm text-slate-400">
                No status history available yet.
              </p>
            </div>
          ) : (
            <div className="relative ml-3 space-y-0 border-l border-slate-700 pl-7">
              {statusHistory.map((log, index) => {
                const meta = getStatus(log.status);
                const Icon = meta.icon;

                return (
                  <div
                    key={
                      log._id ||
                      `${log.status}-${log.timestamp}-${index}`
                    }
                    className="relative pb-7 last:pb-0"
                  >
                    <div
                      className="absolute -left-[37px] top-0 flex h-8 w-8 items-center justify-center rounded-xl border border-slate-700 bg-[#1E293B]"
                      style={{ color: meta.color }}
                    >
                      <Icon size={15} />
                    </div>

                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <div>
                        <h3
                          className="text-sm font-bold"
                          style={{ color: meta.color }}
                        >
                          {meta.label}
                        </h3>

                        {log.changedBy?.name && (
                          <p className="mt-1 text-xs text-slate-500">
                            Updated by {log.changedBy.name}
                          </p>
                        )}
                      </div>

                      <span className="text-xs text-slate-500">
                        {formatDate(log.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default OrderDetails;

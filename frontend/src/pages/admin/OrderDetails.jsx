
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  ExternalLink,
  Package,
  Truck,
  UserRound,
  AlertCircle,
  Navigation,
  ClipboardList,
} from "lucide-react";

import orderService from "../../services/orderService";
import userService from "../../services/userService";

const STATUS_META = {
  placed: {
    label: "Placed",
    color: "text-amber-300",
    background: "bg-amber-400/10 border-amber-400/20",
    dot: "bg-amber-400",
  },
  picked_up: {
    label: "Picked up",
    color: "text-violet-300",
    background: "bg-violet-400/10 border-violet-400/20",
    dot: "bg-violet-400",
  },
  in_transit: {
    label: "In transit",
    color: "text-indigo-300",
    background: "bg-indigo-400/10 border-indigo-400/20",
    dot: "bg-indigo-400",
  },
  delivered: {
    label: "Delivered",
    color: "text-emerald-300",
    background: "bg-emerald-400/10 border-emerald-400/20",
    dot: "bg-emerald-400",
  },
  cancelled: {
    label: "Cancelled",
    color: "text-red-300",
    background: "bg-red-400/10 border-red-400/20",
    dot: "bg-red-400",
  },
};

const getStatus = (status) =>
  STATUS_META[status] || {
    label: status || "Unknown",
    color: "text-slate-300",
    background: "bg-slate-400/10 border-slate-400/20",
    dot: "bg-slate-400",
  };

function DetailCard({ title, icon: Icon, children, action }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111827] shadow-panel">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-300">
            <Icon size={17} />
          </div>
          <h2 className="font-semibold text-white">{title}</h2>
        </div>
        {action}
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

function InfoRow({ label, value, mono = false }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.05] py-3 last:border-0 last:pb-0">
      <span className="text-xs text-slate-500">{label}</span>
      <span
        className={`max-w-[65%] break-words text-right text-sm font-medium text-slate-200 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value || "—"}
      </span>
    </div>
  );
}

function PersonCard({ role, person, emptyText, icon: Icon, accent }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#0B1120] p-4">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
        >
          {person?.name ? (
            <span className="text-base font-bold">
              {person.name.charAt(0).toUpperCase()}
            </span>
          ) : (
            <Icon size={19} />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-xs text-slate-500">{role}</p>
          <p className="mt-1 truncate text-sm font-semibold text-white">
            {person?.name || emptyText}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500">
            {person?.email || (person ? "Email unavailable" : "No agent assigned")}
          </p>
        </div>
      </div>
    </div>
  );
}

function RouteStop({ label, location, marker, copied, onCopy, onOpenMap }) {
  const hasCoordinates =
    location?.latitude != null && location?.longitude != null;

  const coordinates = hasCoordinates
    ? `${location.latitude}, ${location.longitude}`
    : "";

  return (
    <div className="flex gap-4">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
          marker === "A"
            ? "border border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
            : "border border-rose-400/20 bg-rose-400/10 text-rose-300"
        }`}
      >
        {marker}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onCopy}
              disabled={!hasCoordinates}
              title="Copy coordinates"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>

            <button
              type="button"
              onClick={onOpenMap}
              disabled={!hasCoordinates}
              title="Open in Google Maps"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ExternalLink size={15} />
            </button>
          </div>
        </div>

        <p className="mt-2 break-words text-sm font-medium leading-relaxed text-white">
          {location?.address || "Address unavailable"}
        </p>

        <p className="mt-2 break-all font-mono text-xs text-slate-500">
          {hasCoordinates ? coordinates : "Coordinates unavailable"}
        </p>
      </div>
    </div>
  );
}

function AdminOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Request state is associated with the order ID.
  // This also handles navigation directly between different order IDs.
  const [orderState, setOrderState] = useState({
    id: null,
    loading: true,
    order: null,
    error: "",
  });

  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  const loading = orderState.id !== id || orderState.loading;
  const order = orderState.id === id ? orderState.order : null;
  const error = orderState.id === id ? orderState.error : "";

  // Load order.
  useEffect(() => {
    let cancelled = false;

    orderService
      .getAdminOrderById(id)
      .then((result) => {
        if (cancelled) return;

        setOrderState({
          id,
          loading: false,
          order: result?.data?.order || null,
          error: "",
        });
      })
      .catch((err) => {
        if (cancelled) return;

        console.error("Failed to load admin order:", err);

        setOrderState({
          id,
          loading: false,
          order: null,
          error:
            err.response?.data?.message || "Unable to load this order.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Load available delivery agents.
  useEffect(() => {
    let cancelled = false;

    userService
      .getDeliveryAgents()
      .then((result) => {
        if (cancelled) return;

        setAgents(
          result?.data?.users || result?.data?.agents || []
        );
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load delivery agents:", err);
        }
      })
      .finally(() => {
        if (!cancelled) setAgentsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAssignAgent = async () => {
    if (!selectedAgent || assigning) return;

    setAssigning(true);
    setAssignError("");

    try {
      const result = await orderService.assignDeliveryAgent(
        id,
        selectedAgent
      );

      const updatedOrder = result?.data?.order;

      if (updatedOrder) {
        setOrderState({
          id,
          loading: false,
          order: updatedOrder,
          error: "",
        });
      }

      setSelectedAgent("");
    } catch (err) {
      console.error("Failed to assign delivery agent:", err);

      setAssignError(
        err.response?.data?.message ||
          "Unable to assign delivery agent. Please try again."
      );
    } finally {
      setAssigning(false);
    }
  };

  const copyToClipboard = async (value, key) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);

      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? "" : current));
      }, 1600);
    } catch (err) {
      console.error("Unable to copy coordinates:", err);
      setAssignError("Could not copy coordinates. Please try again.");
    }
  };

  const openInMaps = (location) => {
    if (
      location?.latitude == null ||
      location?.longitude == null
    ) {
      return;
    }

    const url = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const timeline = useMemo(() => {
    if (!order) return [];

    const items = [
      {
        key: "created",
        label: "Order placed",
        at: order.createdAt,
        description: "Order successfully created",
        color: "bg-indigo-400",
      },
    ];

    if (order.pickedUpAt) {
      items.push({
        key: "picked",
        label: "Picked up",
        at: order.pickedUpAt,
        description: "Package collected by delivery agent",
        color: "bg-violet-400",
      });
    }

    if (order.deliveredAt) {
      items.push({
        key: "delivered",
        label: "Delivered",
        at: order.deliveredAt,
        description: "Delivery completed",
        color: "bg-emerald-400",
      });
    }

    return items;
  }, [order]);

  // Simple, non-animated loading state.
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#111827] px-6 py-5">
          <Package size={19} className="text-indigo-400" />
          <span className="text-sm font-medium text-slate-300">
            Loading order details...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <div className="rounded-2xl border border-red-400/20 bg-[#111827] p-6">
          <div className="flex items-center gap-3 text-red-300">
            <AlertCircle size={21} />
            <h2 className="font-semibold">Unable to load order</h2>
          </div>

          <p className="mt-3 text-sm text-slate-400">{error}</p>

          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="mt-6 flex items-center gap-2 rounded-xl border border-white/10 bg-[#1E293B] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-indigo-400/30"
          >
            <ArrowLeft size={16} />
            Back to orders
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl py-10">
        <div className="rounded-2xl border border-white/[0.07] bg-[#111827] p-8 text-center">
          <Package size={30} className="mx-auto text-slate-500" />
          <h2 className="mt-4 text-lg font-semibold text-white">
            Order not found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            This order may have been removed or is no longer available.
          </p>

          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            <ArrowLeft size={16} />
            Back to orders
          </button>
        </div>
      </div>
    );
  }

  const status = getStatus(order.status);
  const isUnassigned = !order.deliveryAgent;

  return (
    <div className="space-y-6 pb-8 text-slate-200">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <button
          type="button"
          onClick={() => navigate("/admin/dashboard")}
          className="transition hover:text-indigo-300"
        >
          Dashboard
        </button>

        <span>/</span>

        <button
          type="button"
          onClick={() => navigate("/admin/orders")}
          className="transition hover:text-indigo-300"
        >
          Orders
        </button>

        <span>/</span>

        <span className="font-medium text-slate-300">
          #{order.orderNumber}
        </span>
      </nav>

      {/* Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            className="mb-4 flex items-center gap-2 text-xs font-medium text-slate-400 transition hover:text-indigo-300"
          >
            <ArrowLeft size={14} />
            Back to orders
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Order #{order.orderNumber}
            </h1>

            <span
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${status.color} ${status.background}`}
            >
              <span className={`h-2 w-2 rounded-full ${status.dot}`} />
              {status.label}
            </span>
          </div>

          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <CalendarDays size={14} />
            Placed {new Date(order.createdAt).toLocaleString()}
            <span className="text-slate-700">·</span>
            {formatAge(order.createdAt)} ago
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#111827] px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Order reference
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-200">
            {String(order._id).slice(-10).toUpperCase()}
          </p>
        </div>
      </section>

      {/* Main layout */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column */}
        <div className="space-y-6">
          {/* Route */}
          <DetailCard
            title="Delivery route"
            icon={Navigation}
            action={
              <span className="text-xs text-slate-500">
                Pickup to drop
              </span>
            }
          >
            <div className="space-y-5">
              <RouteStop
                label="Pickup location"
                marker="A"
                location={order.pickupLocation}
                copied={copiedKey === "pickup"}
                onCopy={() =>
                  copyToClipboard(
                    order.pickupLocation?.latitude != null &&
                      order.pickupLocation?.longitude != null
                      ? `${order.pickupLocation.latitude},${order.pickupLocation.longitude}`
                      : "",
                    "pickup"
                  )
                }
                onOpenMap={() => openInMaps(order.pickupLocation)}
              />

              <div className="ml-5 h-7 border-l border-dashed border-slate-700" />

              <RouteStop
                label="Drop location"
                marker="B"
                location={order.dropLocation}
                copied={copiedKey === "drop"}
                onCopy={() =>
                  copyToClipboard(
                    order.dropLocation?.latitude != null &&
                      order.dropLocation?.longitude != null
                      ? `${order.dropLocation.latitude},${order.dropLocation.longitude}`
                      : "",
                    "drop"
                  )
                }
                onOpenMap={() => openInMaps(order.dropLocation)}
              />
            </div>
          </DetailCard>

          {/* People */}
          <DetailCard title="People" icon={UserRound}>
            <div className="grid gap-4 md:grid-cols-2">
              <PersonCard
                role="Customer"
                person={order.customer}
                emptyText="Unknown customer"
                icon={UserRound}
                accent="bg-blue-500/10 text-blue-300"
              />

              <PersonCard
                role="Delivery agent"
                person={order.deliveryAgent}
                emptyText="Not assigned"
                icon={Truck}
                accent="bg-indigo-500/10 text-indigo-300"
              />
            </div>
          </DetailCard>

          {/* Assign agent */}
          {isUnassigned && order.status === "placed" && (
            <section className="overflow-hidden rounded-2xl border border-amber-400/20 bg-[#111827] shadow-panel">
              <div className="border-b border-amber-400/10 bg-amber-400/[0.04] px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-amber-400/10 p-2 text-amber-300">
                    <Truck size={18} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-white">
                      Assign delivery agent
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Choose an available delivery agent for this order.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5">
                {assignError && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    {assignError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="delivery-agent"
                    className="mb-2 block text-xs font-medium text-slate-400"
                  >
                    Select delivery agent
                  </label>

                  <select
                    id="delivery-agent"
                    value={selectedAgent}
                    onChange={(event) =>
                      setSelectedAgent(event.target.value)
                    }
                    disabled={agentsLoading || assigning}
                    className="w-full rounded-xl border border-white/10 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50"
                  >
                    <option value="">
                      {agentsLoading
                        ? "Loading delivery agents..."
                        : "Choose an agent"}
                    </option>

                    {agents.map((agent) => (
                      <option key={agent._id} value={agent._id}>
                        {agent.name} — {agent.email}
                      </option>
                    ))}
                  </select>

                  {!agentsLoading && agents.length === 0 && (
                    <p className="mt-2 text-xs text-amber-300">
                      No delivery agents are currently available.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAssignAgent}
                  disabled={!selectedAgent || assigning || agentsLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/10 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {assigning ? (
                    "Assigning agent..."
                  ) : (
                    <>
                      Assign delivery agent
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Order details */}
          <DetailCard title="Order details" icon={ClipboardList}>
            <InfoRow
              label="Order ID"
              value={String(order._id).slice(-10).toUpperCase()}
              mono
            />

            <InfoRow label="Status" value={status.label} />

            <InfoRow
              label="Created"
              value={new Date(order.createdAt).toLocaleDateString()}
            />

            {order.pickedUpAt && (
              <InfoRow
                label="Picked up"
                value={new Date(order.pickedUpAt).toLocaleDateString()}
              />
            )}

            {order.deliveredAt && (
              <InfoRow
                label="Delivered"
                value={new Date(order.deliveredAt).toLocaleDateString()}
              />
            )}
          </DetailCard>

          {/* Activity timeline */}
          <DetailCard title="Order activity" icon={Clock3}>
            {timeline.length === 0 ? (
              <p className="text-sm text-slate-500">
                No activity recorded yet.
              </p>
            ) : (
              <div className="space-y-0">
                {timeline.map((item, index) => (
                  <div key={item.key} className="relative flex gap-3 pb-6 last:pb-0">
                    {index !== timeline.length - 1 && (
                      <div className="absolute left-[7px] top-4 h-full w-px bg-slate-700" />
                    )}

                    <div
                      className={`relative z-10 mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-[#111827] ${item.color}`}
                    />

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-200">
                        {item.label}
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-slate-500">
                        {item.description}
                      </p>

                      <p className="mt-2 text-[11px] text-slate-500">
                        {item.at
                          ? new Date(item.at).toLocaleString()
                          : "Time unavailable"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </DetailCard>

          {/* Assignment status */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#111827] p-5">
            <div className="flex items-center gap-3">
              <div
                className={`rounded-xl p-2 ${
                  isUnassigned
                    ? "bg-amber-400/10 text-amber-300"
                    : "bg-emerald-400/10 text-emerald-300"
                }`}
              >
                {isUnassigned ? (
                  <AlertCircle size={18} />
                ) : (
                  <CheckCircle2 size={18} />
                )}
              </div>

              <div>
                <p className="text-sm font-semibold text-white">
                  {isUnassigned ? "Awaiting assignment" : "Agent assigned"}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {isUnassigned
                    ? "This order has no delivery agent yet."
                    : "A delivery agent is linked to this order."}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function formatAge(dateStr) {
  if (!dateStr) return "—";

  const diff = Math.max(0, Date.now() - new Date(dateStr).getTime());

  if (!Number.isFinite(diff)) return "—";

  const mins = Math.floor(diff / 60000);

  if (mins < 60) return `${mins}m`;

  const hrs = Math.floor(mins / 60);

  if (hrs < 24) return `${hrs}h ${mins % 60}m`;

  const days = Math.floor(hrs / 24);

  return `${days}d ${hrs % 24}h`;
}

export default AdminOrderDetails;

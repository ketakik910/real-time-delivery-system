
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  UserRound,
  Phone,
  Mail,
  Navigation,
  Bike,
  Truck,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Radio,
  XCircle,
  LoaderCircle,
  Check,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import orderService from "../../services/orderService";
import AgentLocationTracker from "../../components/agent/AgentLocationTracker";

const STATUS_META = {
  placed: {
    label: "Awaiting Pickup",
    icon: Package,
    color: "amber",
    description: "This order is waiting to be picked up.",
  },
  assigned: {
    label: "Assigned",
    icon: UserRound,
    color: "blue",
    description: "This delivery has been assigned to you.",
  },
  picked_up: {
    label: "Picked Up",
    icon: Bike,
    color: "violet",
    description: "The package has been collected successfully.",
  },
  in_transit: {
    label: "In Transit",
    icon: Truck,
    color: "indigo",
    description: "The package is currently on its way.",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    color: "emerald",
    description: "This delivery has been completed.",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    color: "rose",
    description: "This order has been cancelled.",
  },
};

const NEXT_ACTION = {
  placed: {
    next: "picked_up",
    label: "Mark as Picked Up",
    icon: Bike,
    style: "bg-violet-600 hover:bg-violet-500",
    description: "Confirm that you have collected the package.",
  },
  assigned: {
    next: "picked_up",
    label: "Mark as Picked Up",
    icon: Bike,
    style: "bg-violet-600 hover:bg-violet-500",
    description: "Confirm that you have collected the package.",
  },
  picked_up: {
    next: "in_transit",
    label: "Start Delivery",
    icon: Truck,
    style: "bg-indigo-600 hover:bg-indigo-500",
    description: "Confirm that you are beginning the delivery journey.",
  },
  in_transit: {
    next: "delivered",
    label: "Mark as Delivered",
    icon: CheckCircle2,
    style: "bg-emerald-600 hover:bg-emerald-500",
    description: "Confirm that the package has reached the customer.",
  },
};

const STATUS_STEPS = [
  { key: "assigned", label: "Assigned", icon: UserRound },
  { key: "picked_up", label: "Picked Up", icon: Package },
  { key: "in_transit", label: "In Transit", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

function getStatus(status) {
  return (
    STATUS_META[status] || {
      label: status || "Unknown",
      icon: Package,
      color: "slate",
      description: "Current order status.",
    }
  );
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function openInMaps(location) {
  const lat = Number(location?.latitude);
  const lng = Number(location?.longitude);

  if (
    location?.latitude === undefined ||
    location?.longitude === undefined ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return;
  }

  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  window.open(url, "_blank", "noopener,noreferrer");
}

function SectionHeader({ icon: Icon, title, subtitle, right }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-500/10 text-indigo-300">
          <Icon size={19} />
        </div>

        <div>
          <h2 className="font-semibold text-white">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>

      {right}
    </div>
  );
}

function DeliveryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [order, setOrder] = useState(null);

  // Associate request state with the current order ID.
  // This also prevents showing an old order while a new ID loads.
  const [requestState, setRequestState] = useState({
    id: null,
    status: "loading",
    error: "",
  });

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmDelivered, setConfirmDelivered] = useState(false);
  const [actionError, setActionError] = useState("");

  const loading =
    requestState.id !== id || requestState.status === "loading";

  const loadError =
    requestState.id === id && requestState.status === "error"
      ? requestState.error
      : "";

  useEffect(() => {
    let cancelled = false;

    const loadOrder = async () => {
      try {
        const result = await orderService.getAgentOrderById(id);

        if (cancelled) return;

        setOrder(result.data.order);

        setRequestState({
          id,
          status: "success",
          error: "",
        });
      } catch (err) {
        console.error("Failed to load delivery:", err);

        if (cancelled) return;

        setRequestState({
          id,
          status: "error",
          error:
            err.response?.data?.message || "Failed to load delivery.",
        });
      }
    };

    loadOrder();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleStatusUpdate = async (nextStatus) => {
    try {
      setUpdatingStatus(true);
      setActionError("");

      const result = await orderService.updateAgentOrderStatus(
        id,
        nextStatus
      );

      setOrder(result.data.order);
      setConfirmDelivered(false);
    } catch (err) {
      console.error("Failed to update delivery status:", err);

      setActionError(
        err.response?.data?.message ||
          "Failed to update delivery status. Please try again."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePrimaryAction = (nextStatus) => {
    if (nextStatus === "delivered") {
      setConfirmDelivered(true);
      setActionError("");
      return;
    }

    handleStatusUpdate(nextStatus);
  };

  const handleBack = () => {
    navigate("/agent/dashboard");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-10 w-44 rounded-xl bg-[#111827]" />
        <div className="h-44 rounded-3xl border border-slate-800 bg-[#111827]" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 rounded-3xl border border-slate-800 bg-[#111827]" />
          <div className="h-64 rounded-3xl border border-slate-800 bg-[#111827]" />
        </div>
        <div className="h-56 rounded-3xl border border-slate-800 bg-[#111827]" />
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#111827] p-8 text-center shadow-panel">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
            <AlertCircle size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-white">
            {loadError ? "Unable to load delivery" : "Delivery not found"}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            {loadError || "The requested delivery could not be found."}
          </p>

          <button
            onClick={handleBack}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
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
  const nextAction = NEXT_ACTION[order.status];

  const trackingEnabled = ["picked_up", "in_transit"].includes(
    order.status
  );

  const currentStep = STATUS_STEPS.findIndex(
    (step) => step.key === order.status
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Back navigation */}
      <button
        onClick={handleBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      {/* Status hero */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-400/15 bg-gradient-to-br from-[#171D3A] via-[#151B35] to-[#111827] p-6 shadow-glow sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-300/15 bg-indigo-400/10 text-indigo-300">
              <StatusIcon size={29} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                Delivery #{order.orderNumber || order._id?.slice(-6)}
              </p>

              <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                {status.label}
              </h1>

              <p className="mt-1 text-sm text-slate-400">
                Assigned to {user?.name || "Delivery Agent"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-slate-700 bg-[#0B1120]/70 px-4 py-2 sm:self-center">
            <span
              className={`h-2 w-2 rounded-full ${
                trackingEnabled ? "bg-emerald-400" : "bg-slate-500"
              }`}
            />
            <span
              className={`text-xs font-semibold ${
                trackingEnabled ? "text-emerald-300" : "text-slate-400"
              }`}
            >
              {trackingEnabled ? "GPS Active" : "GPS Standby"}
            </span>
          </div>
        </div>

        <div className="relative mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/5 pt-5 text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <CalendarDaysIcon />
            Created {formatDate(order.createdAt)}
          </span>

          <span className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-indigo-300" />
            SwiftDrop protected delivery
          </span>
        </div>
      </section>

      {/* Delivery progress */}
      <section className="rounded-3xl border border-slate-800/80 bg-[#111827] p-5 shadow-panel sm:p-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-white">Delivery Progress</h2>
            <p className="mt-1 text-xs text-slate-500">
              Current order journey
            </p>
          </div>

          <span className="rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
            {order.status?.replaceAll("_", " ")}
          </span>
        </div>

        {order.status === "cancelled" ? (
          <div className="flex items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-300">
            <XCircle size={20} />
            This delivery has been cancelled.
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {STATUS_STEPS.map((step, index) => {
              const StepIcon = step.icon;
              const completed =
                currentStep >= 0 && index <= currentStep;
              const current = index === currentStep;

              return (
                <div key={step.key} className="min-w-0 text-center">
                  <div className="flex items-center">
                    <div
                      className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl border ${
                        completed
                          ? "border-indigo-400/30 bg-indigo-500/15 text-indigo-300"
                          : "border-slate-700 bg-slate-800/60 text-slate-500"
                      } ${current ? "ring-2 ring-indigo-400/20" : ""}`}
                    >
                      {completed && index < currentStep ? (
                        <Check size={18} />
                      ) : (
                        <StepIcon size={18} />
                      )}
                    </div>
                  </div>

                  <p
                    className={`mt-2 text-[10px] font-semibold sm:text-xs ${
                      completed ? "text-slate-200" : "text-slate-500"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Customer and route */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Customer */}
        <section className="rounded-3xl border border-slate-800/80 bg-[#111827] p-5 shadow-panel sm:p-6">
          <SectionHeader
            icon={UserRound}
            title="Customer Details"
            subtitle="Delivery recipient information"
          />

          {order.customer ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-lg font-bold text-indigo-300">
                  {order.customer.name?.[0]?.toUpperCase() || "C"}
                </div>

                <div className="min-w-0">
                  <h3 className="font-semibold text-white">
                    {order.customer.name || "Customer"}
                  </h3>
                  <p className="text-xs text-slate-500">Order recipient</p>
                </div>
              </div>

              {order.customer.email && (
                <div className="mt-5 flex items-center gap-3 border-t border-slate-800 pt-4">
                  <Mail size={16} className="shrink-0 text-slate-500" />
                  <p className="break-all text-sm text-slate-300">
                    {order.customer.email}
                  </p>
                </div>
              )}

              {order.customer.phone && (
                <div className="mt-3 flex items-center gap-3">
                  <Phone size={16} className="shrink-0 text-slate-500" />
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="text-sm text-indigo-300 transition-colors hover:text-indigo-200"
                  >
                    {order.customer.phone}
                  </a>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-[#0B1120] p-4 text-sm text-slate-500">
              Customer information is unavailable.
            </p>
          )}
        </section>

        {/* Route */}
        <section className="rounded-3xl border border-slate-800/80 bg-[#111827] p-5 shadow-panel sm:p-6">
          <SectionHeader
            icon={Navigation}
            title="Delivery Route"
            subtitle="Pickup and destination locations"
          />

          <div className="space-y-5 rounded-2xl border border-slate-800 bg-[#0B1120]/70 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-emerald-400 ring-4 ring-emerald-400/10" />

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                  Pickup Location
                </p>

                <p className="mt-2 break-words text-sm leading-relaxed text-slate-200">
                  {order.pickupLocation?.address ||
                    "Pickup address unavailable"}
                </p>

                <button
                  onClick={() => openInMaps(order.pickupLocation)}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
                >
                  Open in Maps
                  <ExternalLink size={13} />
                </button>
              </div>
            </div>

            <div className="ml-1.5 h-8 border-l border-dashed border-slate-600" />

            <div className="flex items-start gap-3">
              <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-indigo-400 ring-4 ring-indigo-400/10" />

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                  Drop-off Location
                </p>

                <p className="mt-2 break-words text-sm leading-relaxed text-slate-200">
                  {order.dropLocation?.address ||
                    "Drop-off address unavailable"}
                </p>

                <button
                  onClick={() => openInMaps(order.dropLocation)}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-indigo-300 transition-colors hover:text-indigo-200"
                >
                  Open in Maps
                  <ExternalLink size={13} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Live GPS tracking */}
      <section className="rounded-3xl border border-slate-800/80 bg-[#111827] p-5 shadow-panel sm:p-6">
        <SectionHeader
          icon={Radio}
          title="Live Location Sharing"
          subtitle="Real-time delivery location updates"
          right={
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                trackingEnabled
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                  : "border-slate-700 bg-slate-800 text-slate-400"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  trackingEnabled ? "bg-emerald-400" : "bg-slate-500"
                }`}
              />
              {trackingEnabled ? "Sharing" : "Standby"}
            </span>
          }
        />

        <div className="mb-5 rounded-xl border border-slate-800 bg-[#0B1120]/70 p-4">
          <p className="text-sm leading-relaxed text-slate-400">
            {trackingEnabled
              ? "Your location tracker is enabled. Location updates can be shared with the customer while the delivery is in progress."
              : order.status === "delivered"
              ? "This delivery is complete. Live location sharing is no longer required."
              : "Location sharing becomes active after the order has been picked up."}
          </p>
        </div>

        <AgentLocationTracker
          orderId={order._id}
          enabled={trackingEnabled}
        />
      </section>

      {/* Delivery actions */}
      <section className="rounded-3xl border border-indigo-400/15 bg-gradient-to-br from-[#151B35] to-[#111827] p-5 shadow-panel sm:p-7">
        <SectionHeader
          icon={Bike}
          title="Delivery Actions"
          subtitle="Update the progress of this order"
        />

        {actionError && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {actionError}
          </div>
        )}

        {nextAction && !confirmDelivered && (
          <div className="rounded-2xl border border-slate-700/70 bg-[#0B1120]/60 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
                <nextAction.icon size={21} />
              </div>

              <div>
                <p className="font-semibold text-white">
                  Next step: {nextAction.label}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {nextAction.description}
                </p>
              </div>
            </div>

            <button
              onClick={() => handlePrimaryAction(nextAction.next)}
              disabled={updatingStatus}
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${nextAction.style}`}
            >
              {updatingStatus ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Updating delivery...
                </>
              ) : (
                <>
                  <nextAction.icon size={18} />
                  {nextAction.label}
                  <ArrowRightIcon />
                </>
              )}
            </button>
          </div>
        )}

        {confirmDelivered && (
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <CheckCircle2 size={21} />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Confirm delivery completion
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">
                  Have you handed the order over to the customer?
                  Confirm only when the delivery is actually complete.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setConfirmDelivered(false)}
                disabled={updatingStatus}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={() => handleStatusUpdate("delivered")}
                disabled={updatingStatus}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60"
              >
                {updatingStatus ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Confirming...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    Yes, Delivered
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {order.status === "delivered" && (
          <div className="flex items-center gap-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
              <CheckCircle2 size={25} />
            </div>

            <div>
              <h3 className="font-bold text-emerald-300">
                Delivery Successfully Completed
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                This order has been marked as delivered.
              </p>
            </div>
          </div>
        )}

        {order.status === "cancelled" && (
          <div className="flex items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-4 text-sm text-rose-300">
            <XCircle size={19} />
            No delivery actions are available for this cancelled order.
          </div>
        )}
      </section>
    </div>
  );
}

function CalendarDaysIcon() {
  return <Clock3 size={14} className="text-indigo-300" />;
}

function ArrowRightIcon() {
  return <Navigation size={16} />;
}

export default DeliveryDetails;

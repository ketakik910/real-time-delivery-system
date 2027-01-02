import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bike,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
} from "lucide-react";
import agentApplicationService from "../../services/agentApplicationService";

const PAGE_SIZE = 10;

const getPayload = (response) => response?.data ?? response ?? {};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatDuration = (minutes) => {
  if (minutes === null || minutes === undefined) return "—";
  if (minutes < 60) return `${Math.round(minutes)} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
};

function StatusBadge({ status }) {
  const styles = {
    placed: "bg-amber-500/10 text-amber-400",
    picked_up: "bg-blue-500/10 text-blue-400",
    in_transit: "bg-violet-500/10 text-violet-400",
    delivered: "bg-emerald-500/10 text-emerald-400",
  };

  const label = status
    ? status.replaceAll("_", " ")
    : "Unknown";

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-slate-500/10 text-slate-400"
      }`}
    >
      {label}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          {description && (
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          )}
        </div>

        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-slate-700/60 px-4 py-4">
      <p className="text-sm text-slate-400">
        Page {page} of {totalPages}
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default function AgentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [agent, setAgent] = useState(null);
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);

  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const orderParams = {
          page,
          limit: PAGE_SIZE,
        };

        if (statusFilter !== "all") {
          orderParams.status = statusFilter;
        }

        const [detailsResponse, ordersResponse] = await Promise.all([
          agentApplicationService.getAgentDetails(id),
          agentApplicationService.getAgentOrders(id, orderParams),
        ]);

        if (cancelled) return;

        const detailsPayload = getPayload(detailsResponse);
        const ordersPayload = getPayload(ordersResponse);

        const detailsData = detailsPayload.data || detailsPayload;
        const orderData = ordersPayload.data || ordersPayload;

        setAgent(detailsData.agent || null);
        setStats(detailsData.stats || null);
        setOrders(orderData.orders || []);
        setMeta(
          ordersPayload.meta || {
            total: 0,
            totalPages: 1,
          }
        );

        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [id, page, statusFilter]);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-slate-400">
        <Loader2 size={22} className="animate-spin" />
        Loading agent details...
      </div>
    );
  }

  if (error && !agent) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/admin/agents")}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to agents
        </button>

        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/admin/agents")}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to agents
        </button>

        <p className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-400">
          Delivery agent not found.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-slate-100">
      <button
        type="button"
        onClick={() => navigate("/admin/agents")}
        className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to agents
      </button>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Agent profile */}
      <section className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
              <Bike size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">{agent.name}</h1>
              <p className="mt-1 text-sm text-slate-400">
                Delivery agent
              </p>
            </div>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
              agent.isActive
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {agent.isActive ? "Active account" : "Inactive account"}
          </span>
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-700/60 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center gap-3">
            <Mail size={18} className="text-slate-500" />
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Email</p>
              <p className="break-all text-sm text-slate-200">
                {agent.email || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone size={18} className="text-slate-500" />
            <div>
              <p className="text-xs text-slate-500">Phone</p>
              <p className="text-sm text-slate-200">
                {agent.phone || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays size={18} className="text-slate-500" />
            <div>
              <p className="text-xs text-slate-500">Joined</p>
              <p className="text-sm text-slate-200">
                {formatDate(agent.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Agent statistics */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">Delivery statistics</h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total assigned"
            value={stats?.totalAssigned ?? 0}
            icon={Package}
            description="Orders assigned to this agent"
          />

          <StatCard
            title="Delivered"
            value={stats?.delivered ?? 0}
            icon={CheckCircle2}
            description="Successfully delivered orders"
          />

          <StatCard
            title="In progress"
            value={stats?.inProgress ?? 0}
            icon={Truck}
            description="Picked up or in transit"
          />

          <StatCard
            title="Pending"
            value={stats?.pending ?? 0}
            icon={Clock}
            description="Assigned orders not yet picked up"
          />

          <StatCard
            title="Completion rate"
            value={`${Number(stats?.completionRate ?? 0).toFixed(1)}%`}
            icon={CheckCircle2}
            description="Delivered / total assigned"
          />

          <StatCard
            title="Average delivery time"
            value={formatDuration(stats?.averageDeliveryTime)}
            icon={Clock}
            description="Pickup to delivery"
          />
        </div>
      </section>

      {/* Order history */}
      <section className="overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/50">
        <div className="flex flex-col gap-3 border-b border-slate-700/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Order history</h2>
            <p className="mt-1 text-sm text-slate-400">
              {meta.total ?? orders.length} assigned orders
            </p>
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
          >
            <option value="all">All statuses</option>
            <option value="placed">Placed</option>
            <option value="picked_up">Picked up</option>
            <option value="in_transit">In transit</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>

        {orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">
            No orders found for this agent.
          </p>
        ) : (
          <div className="divide-y divide-slate-700/60">
            {orders.map((order) => (
              <div
                key={order._id}
                className="space-y-3 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">
                      {order.orderNumber || "Order"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Created: {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <StatusBadge status={order.status} />
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Customer</p>
                    <p className="mt-1 text-slate-200">
                      {order.customer?.name || "—"}
                    </p>
                    {order.customer?.email && (
                      <p className="mt-1 text-xs text-slate-500">
                        {order.customer.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Pickup location</p>
                    <p className="mt-1 text-slate-200">
                      {order.pickupLocation?.address || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Drop location</p>
                    <p className="mt-1 text-slate-200">
                      {order.dropLocation?.address || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Picked up</p>
                    <p className="mt-1 text-slate-200">
                      {formatDate(order.pickedUpAt)}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Delivered: {formatDate(order.deliveredAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={meta.totalPages || 1}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Package,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  SlidersHorizontal,
  UserRound,
  MapPin,
  X,
  Truck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import orderService from "../../services/orderService";

const STATUS_META = {
  placed: {
    label: "Placed",
    className: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  },
  picked_up: {
    label: "Picked up",
    className: "border-violet-400/20 bg-violet-400/10 text-violet-300",
  },
  in_transit: {
    label: "In transit",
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

function getStatus(status) {
  return (
    STATUS_META[status] || {
      label: status || "Unknown",
      className: "border-slate-500/20 bg-slate-500/10 text-slate-300",
    }
  );
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ title, value, icon: Icon, tone }) {
  const tones = {
    indigo: "bg-indigo-500/10 text-indigo-300",
    violet: "bg-violet-500/10 text-violet-300",
    emerald: "bg-emerald-500/10 text-emerald-300",
    amber: "bg-amber-500/10 text-amber-300",
  };

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-dark-800 p-5 shadow-panel transition-all hover:-translate-y-0.5 hover:border-white/10">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{title}</p>

        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-white">
        {value}
      </p>
    </div>
  );
}

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch orders whenever pagination or server-side status filter changes.
  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      try {
        setError("");

        const params = {
          page,
          limit,
        };

        if (
          statusFilter !== "all" &&
          statusFilter !== "unassigned"
        ) {
          params.status = statusFilter;
        }

        const result = await orderService.getAdminOrders(params);

        if (cancelled) return;

        setOrders(result.data?.orders || []);
        setTotal(Number(result.meta?.total) || 0);
        setTotalPages(Math.max(1, Number(result.meta?.totalPages) || 1));
      } catch (err) {
        console.error("Failed to load admin orders:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load orders. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [page, limit, statusFilter]);

  const loadOrders = () => {
    setRefreshing(true);

    // Trigger a fresh request even when already on page 1.
    if (page === 1) {
      setPage(0);
      return;
    }

    setPage(1);
  };

  // Current-page statistics.
  const stats = useMemo(() => {
    const active = orders.filter((order) =>
      ["placed", "picked_up", "in_transit"].includes(order.status)
    );

    const delivered = orders.filter(
      (order) => order.status === "delivered"
    );

    const unassigned = orders.filter(
      (order) =>
        !order.deliveryAgent &&
        !["delivered", "cancelled"].includes(order.status)
    );

    return {
      total: total,
      active: active.length,
      delivered: delivered.length,
      unassigned: unassigned.length,
    };
  }, [orders, total]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesUnassigned =
        statusFilter !== "unassigned" ||
        (!order.deliveryAgent &&
          !["delivered", "cancelled"].includes(order.status));

      const matchesSearch =
        !query ||
        String(order.orderNumber || "").toLowerCase().includes(query) ||
        String(order.customer?.name || "").toLowerCase().includes(query) ||
        String(order.deliveryAgent?.name || "").toLowerCase().includes(query);

      return matchesUnassigned && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;

    setLoading(true);
    setPage(nextPage);
  };

  const changeLimit = (event) => {
    setLoading(true);
    setLimit(Number(event.target.value));
    setPage(1);
  };

  const changeStatus = (event) => {
    setLoading(true);
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const firstOrder = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastOrder = Math.min(page * limit, total);

  return (
    <div className="min-h-screen bg-dark-900 px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-400">
              <Package size={14} />
              Administration
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Order Management
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Search, review and manage your delivery orders.
            </p>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-dark-800 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-brand-400/30 hover:bg-dark-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} />
            {refreshing ? "Refreshing..." : "Refresh orders"}
          </button>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Total orders" value={loading ? "—" : stats.total} icon={Package} tone="indigo" />
          <StatCard title="Active on this page" value={loading ? "—" : stats.active} icon={Clock3} tone="violet" />
          <StatCard title="Delivered on this page" value={loading ? "—" : stats.delivered} icon={CheckCircle2} tone="emerald" />
          <StatCard title="Unassigned on this page" value={loading ? "—" : stats.unassigned} icon={AlertCircle} tone="amber" />
        </section>

        {/* Attention */}
        {!loading && stats.unassigned > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4 sm:flex-row sm:items-center">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
              <AlertCircle size={20} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-200">
                {stats.unassigned} unassigned orders on this page
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Review these orders and assign an available delivery agent.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setStatusFilter("unassigned");
                setPage(1);
              }}
              className="rounded-lg border border-amber-400/20 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/10"
            >
              Review unassigned orders
            </button>
          </div>
        )}

        {/* Orders panel */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-dark-800 shadow-panel">

          {/* Toolbar */}
          <div className="border-b border-white/[0.06] p-4 sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">All orders</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Showing {filteredOrders.length} of {total} total orders
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 sm:w-72">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search this page..."
                    className="h-11 w-full rounded-xl border border-white/[0.08] bg-dark-900 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500/50 focus:ring-2 focus:ring-brand-500/10"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="relative">
                  <SlidersHorizontal
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <select
                    value={statusFilter}
                    onChange={changeStatus}
                    className="h-11 w-full appearance-none rounded-xl border border-white/[0.08] bg-dark-900 pl-9 pr-9 text-sm text-slate-200 outline-none transition focus:border-brand-500/50 sm:w-44"
                  >
                    <option value="all">All statuses</option>
                    <option value="unassigned">Unassigned</option>
                    <option value="placed">Placed</option>
                    <option value="picked_up">Picked up</option>
                    <option value="in_transit">In transit</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="m-5 flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] p-4 text-sm text-rose-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div className="flex-1">{error}</div>

              <button
                type="button"
                onClick={loadOrders}
                disabled={refreshing}
                className="font-semibold underline underline-offset-4 disabled:opacity-50"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-[220px] items-center justify-center">
              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-dark-900 px-6 py-5">
                <RefreshCw size={19} className="text-brand-400" />
                <span className="text-sm font-medium text-slate-300">
                  Loading orders...
                </span>
              </div>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-500">
                <Package size={25} />
              </div>

              <h3 className="font-semibold text-slate-200">
                No matching orders
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                Try changing your search or status filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setLoading(true);
                  setStatusFilter("all");
                  setPage(1);
                }}
                className="mt-4 text-sm font-semibold text-brand-400 hover:text-brand-300"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[900px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06] bg-white/[0.015] text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      <th className="px-5 py-4">Order</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Delivery agent</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Created</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.045]">
                    {filteredOrders.map((order) => {
                      const status = getStatus(order.status);

                      const unassigned =
                        !order.deliveryAgent &&
                        !["delivered", "cancelled"].includes(order.status);

                      return (
                        <tr key={order._id} className="transition hover:bg-white/[0.025]">
                          <td className="px-5 py-4">
                            <p className="text-sm font-bold text-white">
                              #{order.orderNumber}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">
                              ID: {String(order._id).slice(-8).toUpperCase()}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-xs font-bold text-brand-300">
                                {(order.customer?.name || "?")[0].toUpperCase()}
                              </div>
                              <span className="text-sm text-slate-300">
                                {order.customer?.name || "Unknown"}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-300">
                              <UserRound size={15} className="text-slate-500" />
                              {order.deliveryAgent?.name || (
                                <span className="text-amber-300">Not assigned</span>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span className={`inline-flex rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${status.className}`}>
                              {status.label}
                            </span>

                            {unassigned && (
                              <p className="mt-1 text-[10px] text-amber-400">
                                Needs assignment
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-4 text-xs text-slate-400">
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/orders/${order._id}`)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-brand-400/30 hover:bg-brand-500/10 hover:text-brand-300"
                            >
                              View details
                              <ArrowUpRight size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile and tablet cards */}
              <div className="grid gap-3 p-4 lg:hidden">
                {filteredOrders.map((order) => {
                  const status = getStatus(order.status);

                  return (
                    <article key={order._id} className="rounded-xl border border-white/[0.06] bg-dark-900 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-white">
                            #{order.orderNumber}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <span className={`rounded-lg border px-2 py-1 text-[10px] font-semibold ${status.className}`}>
                          {status.label}
                        </span>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <UserRound size={14} />
                          Customer: {order.customer?.name || "Unknown"}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Truck size={14} />
                          Agent: {order.deliveryAgent?.name || "Not assigned"}
                        </div>

                        {order.pickupLocation?.address && (
                          <div className="flex items-start gap-2 text-xs text-slate-400">
                            <MapPin size={14} className="mt-0.5 shrink-0" />
                            <span className="line-clamp-2">
                              {order.pickupLocation.address}
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate(`/admin/orders/${order._id}`)}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-brand-400/20 bg-brand-500/10 py-2.5 text-xs font-semibold text-brand-300 transition hover:bg-brand-500/15"
                      >
                        View order details
                        <ArrowUpRight size={14} />
                      </button>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {/* Pagination */}
          {!loading && total > 0 && (
            <div className="flex flex-col gap-4 border-t border-white/[0.06] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex flex-col gap-2 text-xs text-slate-400 sm:flex-row sm:items-center sm:gap-4">
                <span>
                  Showing <span className="font-semibold text-white">{firstOrder}–{lastOrder}</span> of{" "}
                  <span className="font-semibold text-white">{total}</span> orders
                </span>

                <div className="flex items-center gap-2">
                  <span>Rows per page</span>
                  <select
                    value={limit}
                    onChange={changeLimit}
                    className="rounded-lg border border-white/10 bg-dark-900 px-2 py-1.5 text-xs text-white outline-none focus:border-brand-500/50"
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="text-xs text-slate-400">
                  Page <span className="font-semibold text-white">{page}</span> of{" "}
                  <span className="font-semibold text-white">{totalPages}</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changePage(page - 1)}
                    disabled={page <= 1}
                    aria-label="Previous page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-dark-900 text-slate-300 transition hover:border-brand-400/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => changePage(page + 1)}
                    disabled={page >= totalPages}
                    aria-label="Next page"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-dark-900 text-slate-300 transition hover:border-brand-400/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminOrders;

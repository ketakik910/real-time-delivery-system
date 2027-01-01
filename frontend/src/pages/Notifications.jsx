
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  Package,
  Truck,
  ShoppingBag,
  Info,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Inbox,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import notificationService from "../services/notificationService";

const getNotificationIcon = (type) => {
  switch (type) {
    case "order_created":
      return ShoppingBag;
    case "order_assigned":
      return Truck;
    case "order_status":
      return Package;
    case "delivery_completed":
      return Check;
    default:
      return Info;
  }
};

const getNotificationStyle = (type) => {
  switch (type) {
    case "order_created":
      return "bg-blue-500/10 text-blue-400";
    case "order_assigned":
      return "bg-violet-500/10 text-violet-400";
    case "order_status":
      return "bg-amber-500/10 text-amber-400";
    case "delivery_completed":
      return "bg-emerald-500/10 text-emerald-400";
    default:
      return "bg-indigo-500/10 text-indigo-400";
  }
};

const formatDate = (date) => {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return value.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

function Notifications() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const limit = 20;

  // Initial loading and pagination.
  useEffect(() => {
    let cancelled = false;

    const fetchNotifications = async () => {
      try {
        const result = await notificationService.getNotifications({
          page,
          limit,
        });

        if (cancelled) return;

        const data = result?.data || result;
        const meta = result?.meta || {};

        setNotifications(data?.notifications || []);
        setUnreadCount(data?.unreadCount || 0);
        setTotal(meta.total || 0);
        setTotalPages(Math.max(1, meta.totalPages || 1));
        setError("");
      } catch (err) {
        if (cancelled) return;

        console.error("Failed to load notifications:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load your notifications. Please try again."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchNotifications();

    return () => {
      cancelled = true;
    };
  }, [page]);

  // Refresh notifications.
  const handleRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      setError("");

      const result = await notificationService.getNotifications({
        page,
        limit,
      });

      const data = result?.data || result;
      const meta = result?.meta || {};

      setNotifications(data?.notifications || []);
      setUnreadCount(data?.unreadCount || 0);
      setTotal(meta.total || 0);
      setTotalPages(Math.max(1, meta.totalPages || 1));
    } catch (err) {
      console.error("Failed to refresh notifications:", err);

      setError(
        err.response?.data?.message ||
          "Unable to refresh your notifications. Please try again."
      );
    } finally {
      setRefreshing(false);
    }
  }, [page]);

  const filteredNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter((item) => !item.isRead);
    }

    if (filter === "read") {
      return notifications.filter((item) => item.isRead);
    }

    return notifications;
  }, [notifications, filter]);

  // Mark one notification as read.
  const handleMarkAsRead = async (notification) => {
    if (!notification || notification.isRead) return;

    try {
      await notificationService.markNotificationAsRead(
        notification._id
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
      setError("");
    } catch (err) {
      console.error("Failed to mark notification as read:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update this notification."
      );
    }
  };

  // Mark all notifications as read.
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      await notificationService.markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
      setError("");
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);

      setError(
        err.response?.data?.message ||
          "Unable to mark notifications as read."
      );
    }
  };

  // Open the related order.
  const handleOpenNotification = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification);
    }

    const orderId =
      typeof notification.relatedOrder === "object"
        ? notification.relatedOrder?._id
        : notification.relatedOrder;

    if (!orderId) return;

    const path =
      user?.role === "admin"
        ? `/admin/orders/${orderId}`
        : user?.role === "delivery_agent"
          ? `/agent/orders/${orderId}`
          : `/orders/${orderId}`;

    navigate(path);
  };

  const filterOptions = [
    { value: "all", label: "All notifications" },
    { value: "unread", label: "Unread" },
    { value: "read", label: "Read" },
  ];

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
            <Bell size={14} />
            <span>Workspace</span>
            <span>/</span>
            <span className="text-indigo-400">Notifications</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Notifications
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Stay updated on orders and delivery activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white shadow-glow transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={15} />
            Mark all as read
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.06] bg-dark-800 p-5 shadow-panel">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">
              Total notifications
            </p>
            <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-400">
              <Bell size={18} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-white">{total}</p>

          <p className="mt-1 text-[11px] text-slate-500">
            Your notification history
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-dark-800 p-5 shadow-panel">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">
              Unread notifications
            </p>
            <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-400">
              <AlertCircle size={18} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-white">
            {unreadCount}
          </p>

          <p className="mt-1 text-[11px] text-slate-500">
            Waiting for your attention
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-dark-800 p-5 shadow-panel">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-400">
              Read notifications
            </p>
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
              <CheckCheck size={18} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold text-white">
            {Math.max(0, total - unreadCount)}
          </p>

          <p className="mt-1 text-[11px] text-slate-500">
            Already reviewed
          </p>
        </div>
      </div>

      {/* Notification panel */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-dark-800 shadow-panel">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-sm font-bold text-white">
              Notification history
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review your latest updates and activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  filter === option.value
                    ? "border border-brand-500/30 bg-brand-500/15 text-indigo-300"
                    : "border border-white/[0.06] bg-white/[0.02] text-slate-400 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-5 mt-4 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-xs text-red-300 sm:mx-6">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <RefreshCw
                size={18}
                className="animate-spin text-indigo-400"
              />
              Loading notifications...
            </div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.03] text-slate-500">
              <Inbox size={27} />
            </div>

            <h3 className="text-sm font-bold text-white">
              {filter === "unread"
                ? "No unread notifications"
                : filter === "read"
                  ? "No read notifications"
                  : "No notifications yet"}
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
              {filter === "unread"
                ? "You're all caught up. New updates will appear here."
                : "When there's an update about your orders or deliveries, you'll find it here."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {filteredNotifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              const iconStyle = getNotificationStyle(notification.type);

              const orderNumber =
                typeof notification.relatedOrder === "object"
                  ? notification.relatedOrder?.orderNumber
                  : null;

              return (
                <div
                  key={notification._id}
                  className={`group flex flex-col gap-4 px-5 py-5 transition hover:bg-white/[0.025] sm:flex-row sm:items-start sm:px-6 ${
                    !notification.isRead
                      ? "bg-indigo-500/[0.035]"
                      : ""
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-200">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-indigo-300">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-400">
                      {notification.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-slate-500">
                      <span>{formatDate(notification.createdAt)}</span>

                      {orderNumber && (
                        <span className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-1 text-indigo-300">
                          Order #{orderNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:pt-1">
                    {!notification.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(notification)}
                        title="Mark as read"
                        className="rounded-lg border border-white/[0.07] bg-white/[0.03] p-2 text-slate-400 transition hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-300"
                      >
                        <Check size={15} />
                      </button>
                    )}

                    {notification.relatedOrder && (
                      <button
                        type="button"
                        onClick={() =>
                          handleOpenNotification(notification)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-[10px] font-semibold text-slate-300 transition hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-300"
                      >
                        View order
                        <ArrowUpRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-slate-500">
              Page{" "}
              <span className="font-semibold text-slate-300">{page}</span>{" "}
              of{" "}
              <span className="font-semibold text-slate-300">
                {totalPages}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-slate-300 transition hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-slate-300 transition hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;

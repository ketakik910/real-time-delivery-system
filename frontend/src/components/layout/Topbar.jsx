
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  Bell,
  LogOut,
  ChevronDown,
  CheckCheck,
  Package,
  AlertCircle,
  X,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import connectSocket from "../../services/socketService";
import notificationService from "../../services/notificationService";

const formatTime = (date) => {
  if (!date) return "";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  return value.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationError, setNotificationError] = useState("");

  const notificationRef = useRef(null);

  const pageTitles = {
    "/dashboard": "Customer Overview",
    "/orders/create": "Create New Order",
    "/agent/dashboard": "Delivery Overview",
    "/admin/dashboard": "Admin Overview",
    "/admin/orders": "Order Management",
    "/notifications": "Notifications",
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

  // Fetch notification history and subscribe to live events.
  useEffect(() => {
    let socket;
    let mounted = true;

    const loadNotifications = async () => {
      try {
        const result = await notificationService.getNotifications({
          page: 1,
          limit: 20,
        });

        if (!mounted) return;

        const data = result?.data || result;

        setNotifications(data?.notifications || []);
        setUnreadCount(data?.unreadCount || 0);
        setNotificationError("");
      } catch (error) {
        if (!mounted) return;

        setNotificationError(
          error.response?.data?.message ||
            "Unable to load notifications."
        );
      } finally {
        if (mounted) {
          setNotificationsLoading(false);
        }
      }
    };

    const handleNewNotification = (notification) => {
      if (!mounted || !notification?._id) return;

      setNotifications((previous) => {
        const exists = previous.some(
          (item) => item._id === notification._id
        );

        if (exists) return previous;

        return [notification, ...previous].slice(0, 20);
      });

      if (!notification.isRead) {
        setUnreadCount((count) => count + 1);
      }
    };

    loadNotifications();

    try {
      socket = connectSocket();
      socket.on("notification:new", handleNewNotification);
    } catch (error) {
      console.error("Notification socket connection failed:", error);
    }

    return () => {
      mounted = false;

      if (socket) {
        socket.off("notification:new", handleNewNotification);
        socket.disconnect();
      }
    };
  }, []);

  // Close dropdown when clicking outside.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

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
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  };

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
    } catch (error) {
      console.error("Unable to mark all notifications as read:", error);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification);
    }

    setNotificationOpen(false);

    const orderId =
      typeof notification.relatedOrder === "object"
        ? notification.relatedOrder?._id
        : notification.relatedOrder;

    if (!orderId) return;

    const orderPath =
      user?.role === "admin"
        ? `/admin/orders/${orderId}`
        : user?.role === "delivery_agent"
          ? `/agent/orders/${orderId}`
          : `/orders/${orderId}`;

    navigate(orderPath);
  };

  const handleViewAll = () => {
    setNotificationOpen(false);
    navigate("/notifications");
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
        {/* Notification dropdown */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => setNotificationOpen((open) => !open)}
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={notificationOpen}
            className="relative rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
          >
            <Bell size={18} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-dark-900 bg-brand-500 px-1 text-[9px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-[calc(100%+14px)] z-50 w-[min(370px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827] shadow-2xl shadow-black/40">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Notifications
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-500">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      title="Mark all as read"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-indigo-300"
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setNotificationOpen(false)}
                    aria-label="Close notifications"
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Notification list */}
              <div className="max-h-[390px] overflow-y-auto">
                {notificationsLoading ? (
                  <div className="px-4 py-10 text-center text-sm text-slate-400">
                    Loading notifications...
                  </div>
                ) : notificationError ? (
                  <div className="px-4 py-10 text-center">
                    <AlertCircle
                      size={22}
                      className="mx-auto mb-2 text-amber-400"
                    />
                    <p className="text-xs text-slate-400">
                      {notificationError}
                    </p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-10 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04] text-slate-500">
                      <Bell size={19} />
                    </div>

                    <p className="text-sm font-medium text-slate-300">
                      You're all caught up
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      New notifications will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification._id}
                      type="button"
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      className={`flex w-full gap-3 border-b border-white/[0.05] px-4 py-3 text-left transition hover:bg-white/[0.04] ${
                        !notification.isRead
                          ? "bg-indigo-500/[0.05]"
                          : ""
                      }`}
                    >
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
                        <Package size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-200">
                            {notification.title}
                          </p>

                          {!notification.isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-400" />
                          )}
                        </div>

                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[10px] text-slate-500">
                          {formatTime(notification.createdAt)}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* View all footer */}
              <div className="border-t border-white/[0.06] p-2">
                <button
                  type="button"
                  onClick={handleViewAll}
                  className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/10 hover:text-indigo-200"
                >
                  View All Notifications
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />

        {/* User profile */}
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

        {/* Logout */}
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

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import orderService from "../../services/orderService";
import connectSocket from "../../services/socketService";
import AdminLiveMap from "../../components/admin/AdminLiveMap";
import "./css/AdminDashboard.css";

// ---- Status config ----
const STATUS_META = {
  placed:     { label: "Placed",       color: "#f59e0b", icon: "📦" },
  assigned:   { label: "Assigned",     color: "#3b82f6", icon: "👤" },
  picked_up:  { label: "Picked Up",    color: "#8b5cf6", icon: "🛵" },
  in_transit: { label: "In Transit",   color: "#6366f1", icon: "🚚" },
  delivered:  { label: "Delivered",    color: "#22c55e", icon: "✅" },
  cancelled:  { label: "Cancelled",    color: "#ef4444", icon: "❌" },
};
const getStatus = (s) =>
  STATUS_META[s] || { label: s, color: "#8b95b5", icon: "•" };

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liveLocations, setLiveLocations] = useState({});
  const [socketConnected, setSocketConnected] = useState(false);

  // ---- Load orders (filter-aware) ----
  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const params = { page: 1, limit: 50 };
        if (status) params.status = status;

        const result = await orderService.getAdminOrders(params);
        setOrders(result.data.orders);
      } catch (error) {
        console.error("Failed to load admin orders:", error);
        setError(error.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [status]);

  // ---- Live monitoring socket ----
  useEffect(() => {
    let socket;

    try {
      socket = connectSocket();

      socket.on("connect", () => {
        console.log("Admin monitoring socket connected:", socket.id);
        setSocketConnected(true);
        socket.emit("join:admin-monitoring");
      });

      socket.on("admin:monitoring:joined", (data) => {
        console.log("Joined admin monitoring:", data);
      });

      socket.on("admin:location:updated", (data) => {
        console.log("Admin live location:", data);

        setLiveLocations((previous) => ({
          ...previous,
          [data.orderId]: data,
        }));
      });

      socket.on("connect_error", (error) => {
        console.error("Admin monitoring socket error:", error.message);
        setSocketConnected(false);
      });

      socket.on("disconnect", () => setSocketConnected(false));
    } catch (error) {
      console.error("Failed to initialize admin monitoring:", error);
    }

    return () => {
      if (!socket) return;

      socket.off("connect");
      socket.off("admin:monitoring:joined");
      socket.off("admin:location:updated");
      socket.off("connect_error");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, []);

  // ---- Derived lists ----
  const activeOrders = orders.filter(
    (order) =>
      order.status === "placed" ||
      order.status === "picked_up" ||
      order.status === "in_transit"
  );
  const deliveredOrders = orders.filter((order) => order.status === "delivered");
  const unassignedOrders = orders.filter((order) => !order.deliveryAgent);

  const handleLogout = () => {
    logout();
  };

  // ---- Loading skeleton ----
  if (loading) {
    return (
      <div className="ad-page">
        <div className="ad-container">
          <div className="skeleton skeleton-header"></div>
          <div className="stat-grid">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton skeleton-card"></div>
            ))}
          </div>
          <div className="skeleton skeleton-map"></div>
          <div className="skeleton skeleton-row"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="ad-page">
      {/* ---------- NAVBAR ---------- */}
      <nav className="ad-navbar fade-in-down">
        <div className="nav-brand">
          <span className="brand-icon bounce">🗺️</span>
          <span className="brand-name">SwiftDrop · Admin</span>
        </div>

        <div className="nav-user">
          <span className={`socket-pill ${socketConnected ? "on" : "off"}`}>
            <span className="socket-dot"></span>
            {socketConnected ? "Live" : "Reconnecting"}
          </span>

          <div className="avatar">{user?.name?.[0]?.toUpperCase() || "A"}</div>
          <span className="user-name">{user?.name}</span>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="ad-container">
        {/* ---------- HEADER ---------- */}
        <header className="ad-header fade-in-up">
          <div>
            <h1>Command Center</h1>
            <p className="ad-subtitle">
              Live overview of {orders.length} orders across the network.
            </p>
          </div>

          {/* Filter */}
          <div className="filter-wrap">
            <label htmlFor="status-filter">Filter</label>
            <select
              id="status-filter"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="status-select"
            >
              <option value="">All Orders</option>
              <option value="placed">Placed</option>
              <option value="picked_up">Picked Up</option>
              <option value="in_transit">In Transit</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </header>

        {/* ---------- ERROR ---------- */}
        {error && (
          <div className="error-box fade-in-up">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* ---------- NEEDS ATTENTION ---------- */}
        {unassignedOrders.length > 0 && (
          <section className="attention-banner fade-in-up">
            <div className="attention-icon">🚨</div>
            <div className="attention-content">
              <strong>
                {unassignedOrders.length}{" "}
                {unassignedOrders.length === 1 ? "order needs" : "orders need"} an
                agent
              </strong>
              <p>Auto-assignment pending. Manual override may be required.</p>
            </div>
            <button
              className="btn btn-warn btn-hover-lift"
              onClick={() => {
                setStatus("");
                window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
              }}
            >
              Review →
            </button>
          </section>
        )}

        {/* ---------- STATS ---------- */}
        <section className="stat-grid fade-in-up">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: "rgba(37,99,235,0.15)", color: "#2563eb" }}>
              🧾
            </div>
            <div>
              <p className="stat-label">Total Orders</p>
              <strong className="stat-value">{orders.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: "rgba(99,102,241,0.15)", color: "#6366f1" }}>
              ⏳
            </div>
            <div>
              <p className="stat-label">Active Deliveries</p>
              <strong className="stat-value">{activeOrders.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e" }}>
              ✅
            </div>
            <div>
              <p className="stat-label">Delivered</p>
              <strong className="stat-value">{deliveredOrders.length}</strong>
            </div>
          </div>

          <div className="stat-card" style={unassignedOrders.length > 0 ? { borderColor: "rgba(245,158,11,0.5)" } : {}}>
            <div className="stat-icon" style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b" }}>
              ⚠️
            </div>
            <div>
              <p className="stat-label">Unassigned</p>
              <strong className="stat-value" style={unassignedOrders.length > 0 ? { color: "#f59e0b" } : {}}>
                {unassignedOrders.length}
              </strong>
            </div>
          </div>
        </section>

        {/* ---------- LIVE MONITORING ---------- */}
        <section className="panel fade-in-up">
          <div className="panel-head">
            <h2>🛰️ Live Delivery Monitoring</h2>
            <span className="panel-hint">
              {activeOrders.length} active · {Object.keys(liveLocations).length} with GPS
            </span>
          </div>

          {activeOrders.length === 0 ? (
            <div className="empty-inline">
              <span>😴</span> No active deliveries right now.
            </div>
          ) : (
            <>
              <div className="map-wrap">
                <AdminLiveMap orders={activeOrders} liveLocations={liveLocations} />
              </div>

              <div className="live-grid">
                {activeOrders.map((order) => {
                  const location = liveLocations[order._id];
                  const s = getStatus(order.status);
                  const hasGps = !!location;

                  return (
                    <div key={order._id} className="live-card">
                      <div className="live-top">
                        <strong>#{order.orderNumber}</strong>
                        <span
                          className="status-badge"
                          style={{
                            color: s.color,
                            background: `${s.color}1a`,
                            border: `1px solid ${s.color}55`,
                          }}
                        >
                          {s.icon} {s.label}
                        </span>
                      </div>

                      <div className="live-agent">
                        <span className="mini-avatar">
                          {order.deliveryAgent?.name?.[0]?.toUpperCase() || "?"}
                        </span>
                        <span className="live-agent-name">
                          {order.deliveryAgent?.name || "No agent assigned"}
                        </span>
                      </div>

                      <div className="live-gps">
                        {hasGps ? (
                          <>
                            <span className="gps-dot live"></span>
                            <span className="gps-text">
                              {Number(location.latitude).toFixed(4)},{" "}
                              {Number(location.longitude).toFixed(4)}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="gps-dot idle"></span>
                            <span className="gps-text muted">Waiting for GPS…</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* ---------- ORDERS TABLE ---------- */}
        <section className="panel fade-in-up">
          <div className="panel-head">
            <h2>📋 Order Management</h2>
            <span className="panel-hint">{orders.length} total</span>
          </div>

          {orders.length === 0 ? (
            <div className="empty-inline">
              <span>📭</span> No orders found.
            </div>
          ) : (
            <div className="orders-table">
              {orders.map((order, idx) => {
                const s = getStatus(order.status);
                const isUnassigned = !order.deliveryAgent;

                return (
                  <div
                    key={order._id}
                    className={`order-row ${isUnassigned ? "unassigned" : ""}`}
                    style={{ animationDelay: `${idx * 0.03}s` }}
                  >
                    <div className="row-main">
                      <div className="row-header">
                        <div className="row-number">
                          <span className="order-icon">📦</span>
                          <strong>#{order.orderNumber}</strong>
                          {isUnassigned && <span className="unassigned-tag">Unassigned</span>}
                        </div>
                        <span
                          className="status-badge"
                          style={{
                            color: s.color,
                            background: `${s.color}1a`,
                            border: `1px solid ${s.color}55`,
                          }}
                        >
                          {s.icon} {s.label}
                        </span>
                      </div>

                      <div className="row-meta">
                        <div className="meta-item">
                          <span className="meta-label">Customer</span>
                          <span className="meta-value">{order.customer?.name || "Unknown"}</span>
                        </div>
                        <div className="meta-item">
                          <span className="meta-label">Agent</span>
                          <span className="meta-value" style={isUnassigned ? { color: "#f59e0b" } : {}}>
                            {order.deliveryAgent?.name || "Not assigned"}
                          </span>
                        </div>
                      </div>

                      <div className="row-route">
                        <span className="route-chip pickup">🏪 {order.pickupLocation.address}</span>
                        <span className="route-arrow">→</span>
                        <span className="route-chip drop">🏠 {order.dropLocation.address}</span>
                      </div>
                    </div>

                    <button
                      className="btn btn-ghost row-btn"
                      onClick={() => navigate(`/admin/orders/${order._id}`)}
                    >
                      View →
                    </button>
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

export default AdminDashboard;
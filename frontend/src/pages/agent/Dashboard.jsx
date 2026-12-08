import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import orderService from "../../services/orderService";
import "./css/AgentDashboard.css";

// ---- Status config ----
const STATUS_META = {
  placed:     { label: "Awaiting Pickup", color: "#f59e0b", icon: "📦" },
  assigned:   { label: "Assigned",        color: "#3b82f6", icon: "👤" },
  picked_up:  { label: "Picked Up",       color: "#8b5cf6", icon: "🛵" },
  in_transit: { label: "In Transit",      color: "#6366f1", icon: "🚚" },
  delivered:  { label: "Delivered",       color: "#22c55e", icon: "✅" },
  cancelled:  { label: "Cancelled",       color: "#ef4444", icon: "❌" },
};
const getStatus = (s) =>
  STATUS_META[s] || { label: s, color: "#8b95b5", icon: "•" };

function AgentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("active"); // "active" | "delivered" | "all"
  const [isOnline, setIsOnline] = useState(true); // cosmetic toggle for now

  useEffect(() => {
    const loadAssignedOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await orderService.getAgentOrders({
          page: 1,
          limit: 20,
        });

        setOrders(result.data.orders);
      } catch (error) {
        console.error("Failed to load assigned orders:", error);
        setError(
          error.response?.data?.message || "Failed to load assigned orders"
        );
      } finally {
        setLoading(false);
      }
    };

    loadAssignedOrders();
  }, []);

  const activeOrders = orders.filter(
    (order) =>
      order.status === "placed" ||
      order.status === "picked_up" ||
      order.status === "in_transit"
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

  // ---- Loading skeleton ----
  if (loading) {
    return (
      <div className="agent-page">
        <div className="agent-container">
          <div className="skeleton skeleton-header"></div>
          <div className="stat-grid">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton skeleton-card"></div>)}
          </div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-row"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="agent-page">
      {/* ---------- NAVBAR ---------- */}
      <nav className="agent-navbar fade-in-down">
        <div className="nav-brand">
          <span className="brand-icon bounce">🛵</span>
          <span className="brand-name">SwiftDrop · Agent</span>
        </div>

        <div className="nav-user">
          <button
            className={`online-toggle ${isOnline ? "on" : "off"}`}
            onClick={() => setIsOnline((v) => !v)}
            title="Toggle availability"
          >
            <span className="online-dot"></span>
            {isOnline ? "Online" : "Offline"}
          </button>

          <div className="avatar">{user?.name?.[0]?.toUpperCase() || "A"}</div>
          <span className="user-name">{user?.name}</span>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      </nav>

      <div className="agent-container">
        {/* ---------- HEADER ---------- */}
        <header className="agent-header fade-in-up">
          <div>
            <h1>
              Hey, <span className="highlight">{user?.name?.split(" ")[0] || "Agent"}</span> 👋
            </h1>
            <p className="agent-subtitle">
              {activeOrders.length > 0
                ? `You have ${activeOrders.length} active ${
                    activeOrders.length === 1 ? "delivery" : "deliveries"
                  } to handle.`
                : "No active deliveries right now. Stay sharp!"}
            </p>
          </div>
        </header>

        {/* ---------- ERROR ---------- */}
        {error && (
          <div className="error-box fade-in-up">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* ---------- STATS ---------- */}
        <section className="stat-grid fade-in-up">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: "rgba(37,99,235,0.15)", color: "#2563eb" }}>📋</div>
            <div>
              <p className="stat-label">Total Assigned</p>
              <strong className="stat-value">{orders.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b" }}>⏳</div>
            <div>
              <p className="stat-label">Active Deliveries</p>
              <strong className="stat-value">{activeOrders.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e" }}>✅</div>
            <div>
              <p className="stat-label">Delivered</p>
              <strong className="stat-value">{deliveredOrders.length}</strong>
            </div>
          </div>
        </section>

        {/* ---------- DELIVERIES ---------- */}
        <section className="orders-section fade-in-up">
          <div className="orders-header">
            <h2>Assigned Deliveries</h2>

            <div className="tabs">
              <button
                className={`tab ${activeTab === "active" ? "active" : ""}`}
                onClick={() => setActiveTab("active")}
              >
                Active <span className="tab-count">{activeOrders.length}</span>
              </button>
              <button
                className={`tab ${activeTab === "delivered" ? "active" : ""}`}
                onClick={() => setActiveTab("delivered")}
              >
                Delivered <span className="tab-count">{deliveredOrders.length}</span>
              </button>
              <button
                className={`tab ${activeTab === "all" ? "active" : ""}`}
                onClick={() => setActiveTab("all")}
              >
                All <span className="tab-count">{orders.length}</span>
              </button>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🛵</div>
              <h3>No deliveries here</h3>
              <p>
                {activeTab === "active"
                  ? "You're all caught up. New assignments will appear here."
                  : "Nothing in this list yet."}
              </p>
            </div>
          ) : (
            <div className="orders-list">
              {filteredOrders.map((order, idx) => {
                const status = getStatus(order.status);
                const isAwaitingPickup = order.status === "placed";
                return (
                  <div
                    key={order._id}
                    className={`delivery-card hover-lift ${isAwaitingPickup ? "priority" : ""}`}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    {isAwaitingPickup && (
                      <div className="priority-stripe">
                        ⚡ Awaiting pickup — head to the store
                      </div>
                    )}

                    <div className="delivery-top">
                      <div className="delivery-number">
                        <span className="order-icon">📦</span>
                        <strong>#{order.orderNumber}</strong>
                      </div>
                      <span
                        className="status-badge"
                        style={{
                          color: status.color,
                          background: `${status.color}1a`,
                          border: `1px solid ${status.color}55`,
                        }}
                      >
                        {status.icon} {status.label}
                      </span>
                    </div>

                    {/* Customer */}
                    {order.customer?.name && (
                      <div className="customer-row">
                        <span className="customer-avatar">
                          {order.customer.name[0]?.toUpperCase()}
                        </span>
                        <span className="customer-name">{order.customer.name}</span>
                      </div>
                    )}

                    {/* Route */}
                    <div className="route-block">
                      <div className="route-point">
                        <span className="route-dot pickup"></span>
                        <div>
                          <p className="route-label">Pickup</p>
                          <p className="route-address">{order.pickupLocation.address}</p>
                        </div>
                      </div>
                      <div className="route-line"></div>
                      <div className="route-point">
                        <span className="route-dot drop"></span>
                        <div>
                          <p className="route-label">Drop-off</p>
                          <p className="route-address">{order.dropLocation.address}</p>
                        </div>
                      </div>
                    </div>

                    <div className="delivery-footer">
                      <button
                        className="btn btn-primary btn-hover-lift"
                        onClick={() => navigate(`/agent/orders/${order._id}`)}
                      >
                        {isAwaitingPickup
                          ? "Start Delivery →"
                          : order.status === "delivered"
                          ? "View Summary"
                          : "Manage Delivery →"}
                      </button>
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

export default AgentDashboard;
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import orderService from "../../services/orderService";
import "../../css/Dashboard.css";

// ---- Helpers ----
const STATUS_META = {
  placed:      { label: "Order Placed",   color: "#f59e0b", icon: "📦" },
  picked_up:   { label: "Picked Up",      color: "#3b82f6", icon: "🛵" },
  in_transit:  { label: "In Transit",     color: "#8b5cf6", icon: "🚚" },
  delivered:   { label: "Delivered",      color: "#22c55e", icon: "✅" },
  cancelled:   { label: "Cancelled",      color: "#ef4444", icon: "❌" },
};

const getStatus = (status) =>
  STATUS_META[status] || { label: status, color: "#8b95b5", icon: "•" };

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // "all" | "active" | "delivered"

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await orderService.getCustomerOrders({
          page: 1,
          limit: 10,
        });

        setOrders(result.data.orders);
      } catch (error) {
        console.error("Failed to load orders:", error);

        setError(
          error.response?.data?.message || "Failed to load orders"
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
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

  const handleLogout = () => {
    logout();
  };

  // ---- Loading skeleton ----
  if (loading) {
    return (
      <div className="dash-page">
        <div className="dash-container">
          <div className="skeleton-header">
            <div className="skeleton skeleton-line w-40"></div>
            <div className="skeleton skeleton-line w-20"></div>
          </div>
          <div className="stat-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton skeleton-card"></div>
            ))}
          </div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-row"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-page">
      {/* ---------- NAVBAR ---------- */}
      <nav className="dash-navbar fade-in-down">
        <div className="nav-brand">
          <span className="brand-icon bounce">🚚</span>
          <span className="brand-name">SwiftDrop</span>
        </div>
        <div className="nav-user">
          <div className="avatar">{user?.name?.[0]?.toUpperCase() || "U"}</div>
          <span className="user-name">{user?.name}</span>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="dash-container">
        {/* ---------- HEADER ---------- */}
        <header className="dash-header fade-in-up">
          <div>
            <h1>
              Welcome back, <span className="highlight">{user?.name?.split(" ")[0] || "there"}</span> 👋
            </h1>
            <p className="dash-subtitle">
              Here's what's happening with your deliveries today.
            </p>
          </div>
          <button
            className="btn btn-primary btn-hover-lift"
            onClick={() => navigate("/orders/create")}
          >
            <span>＋</span> Create New Order
          </button>
        </header>

        {/* ---------- ERROR ---------- */}
        {error && (
          <div className="error-box fade-in-up">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* ---------- OVERVIEW STATS ---------- */}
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
            <div className="stat-icon" style={{ background: "rgba(245,158,11,0.15)", color: "#f59e0b" }}>
              ⏳
            </div>
            <div>
              <p className="stat-label">Active Orders</p>
              <strong className="stat-value">{activeOrders.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e" }}>
              ✅
            </div>
            <div>
              <p className="stat-label">Delivered Orders</p>
              <strong className="stat-value">{deliveredOrders.length}</strong>
            </div>
          </div>
        </section>

        {/* ---------- ORDERS ---------- */}
        <section className="orders-section fade-in-up">
          <div className="orders-header">
            <h2>Your Orders</h2>

            <div className="tabs">
              <button
                className={`tab ${activeTab === "all" ? "active" : ""}`}
                onClick={() => setActiveTab("all")}
              >
                All <span className="tab-count">{orders.length}</span>
              </button>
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
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <h3>No orders yet</h3>
              <p>When you place an order, it will show up here.</p>
              <button
                className="btn btn-primary btn-hover-lift"
                onClick={() => navigate("/orders/create")}
              >
                Place your first order
              </button>
            </div>
          ) : (
            <div className="orders-list">
              {filteredOrders.map((order, idx) => {
                const status = getStatus(order.status);
                return (
                  <div
                    key={order._id}
                    className="order-card hover-lift"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                    onClick={() => navigate(`/orders/${order._id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && navigate(`/orders/${order._id}`)}
                  >
                    <div className="order-top">
                      <div className="order-number">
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

                    <div className="order-route">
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

                    <div className="order-footer">
                      <span className="track-link">
                        {order.status === "delivered" ? "View details" : "Track delivery →"}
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

export default Dashboard;
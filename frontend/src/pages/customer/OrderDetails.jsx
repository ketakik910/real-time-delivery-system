import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import orderService from "../../services/orderService";
import connectSocket from "../../services/socketService";
import LiveTrackingMap from "../../components/customer/LiveTrackingMap";
import "../../css/OrderDetails.css";

// ---- Status config ----
const STATUS_META = {
  placed:     { label: "Order Placed",  color: "#f59e0b", icon: "📦", step: 1 },
  assigned:   { label: "Agent Assigned",color: "#3b82f6", icon: "👤", step: 2 },
  picked_up:  { label: "Picked Up",     color: "#8b5cf6", icon: "🛵", step: 3 },
  in_transit: { label: "In Transit",    color: "#6366f1", icon: "🚚", step: 4 },
  delivered:  { label: "Delivered",     color: "#22c55e", icon: "✅", step: 5 },
  cancelled:  { label: "Cancelled",     color: "#ef4444", icon: "❌", step: 0 },
};
const STATUS_FLOW = ["placed", "assigned", "picked_up", "in_transit", "delivered"];

const getStatus = (s) =>
  STATUS_META[s] || { label: s, color: "#8b95b5", icon: "•", step: 0 };

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);
  const [latestLocation, setLatestLocation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const [orderResult, historyResult, locationResult] = await Promise.all([
          orderService.getCustomerOrderById(id),
          orderService.getOrderStatusHistory(id),
          orderService.getLatestOrderLocation(id),
        ]);

        setOrder(orderResult.data.order);
        setStatusHistory(historyResult.data.statusHistory);
        setLatestLocation(locationResult.data.location);
        console.log("Order loaded:", orderResult.data.order);
      } catch (error) {
        console.error("Failed to load order:", error);
        setError(error.response?.data?.message || "Failed to load order");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  useEffect(() => {
    let socket;

    try {
      socket = connectSocket();

      socket.on("connect", () => {
        console.log("Connected to Socket.IO:", socket.id);
        setIsLive(true);

        socket.emit("join:order", { orderId: id });
      });

      socket.on("order:joined", (data) => {
        console.log("Joined order room:", data);
      });

      socket.on("location:updated", (data) => {
        console.log("Live location received:", data);

        setLatestLocation({
          latitude: data.latitude,
          longitude: data.longitude,
          timestamp: data.timestamp,
        });
      });

      socket.on("order:error", (data) => {
        console.error("Order socket error:", data);
      });

      socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error.message);
        setIsLive(false);
      });

      socket.on("disconnect", () => setIsLive(false));
    } catch (error) {
      console.error("Failed to initialize socket:", error);
    }

    return () => {
      if (socket) {
        socket.off("connect");
        socket.off("order:joined");
        socket.off("location:updated");
        socket.off("order:error");
        socket.off("connect_error");
        socket.off("disconnect");
        socket.disconnect();
      }
    };
  }, [id]);

  // ---------- Guards ----------
  if (loading) {
    return (
      <div className="od-page">
        <div className="od-container">
          <div className="skeleton skeleton-back"></div>
          <div className="skeleton skeleton-hero"></div>
          <div className="skeleton skeleton-map"></div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-row"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="od-page">
        <div className="od-container error-state">
          <div className="error-icon">⚠️</div>
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="od-page">
        <div className="od-container error-state">
          <div className="error-icon">🔍</div>
          <h2>Order not found</h2>
          <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const status = getStatus(order.status);
  const currentStep = status.step;
  const isTerminal = order.status === "delivered" || order.status === "cancelled";

  const copyCoords = (lat, lng) => {
    navigator.clipboard?.writeText(`${lat}, ${lng}`);
  };

  return (
    <div className="od-page">
      <div className="od-container">
        {/* ---------- BACK ---------- */}
        <button className="back-btn fade-in-up" onClick={() => navigate("/dashboard")}>
          ← Back to Dashboard
        </button>

        {/* ---------- STATUS HERO ---------- */}
        <section
          className="status-hero fade-in-up"
          style={{ borderColor: `${status.color}55`, background: `linear-gradient(135deg, ${status.color}18, #121a2e 60%)` }}
        >
          <div className="hero-left">
            <div className="hero-icon" style={{ background: `${status.color}22`, color: status.color }}>
              {status.icon}
            </div>
            <div>
              <p className="hero-order-number">Order #{order.orderNumber}</p>
              <h1 style={{ color: status.color }}>{status.label}</h1>
              <p className="hero-created">
                Placed {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          {!isTerminal && (
            <div className={`live-pill ${isLive ? "live" : "offline"}`}>
              <span className="live-dot"></span>
              {isLive ? "Live tracking" : "Reconnecting..."}
            </div>
          )}
        </section>

        {/* ---------- PROGRESS STEPPER ---------- */}
        {order.status !== "cancelled" && (
          <section className="stepper fade-in-up">
            {STATUS_FLOW.map((key, idx) => {
              const meta = getStatus(key);
              const isDone = currentStep >= meta.step;
              const isCurrent = currentStep === meta.step;
              return (
                <div key={key} className={`step ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}`}>
                  <div className="step-circle" style={isDone ? { background: meta.color, borderColor: meta.color } : {}}>
                    {isDone ? "✓" : idx + 1}
                  </div>
                  <p className="step-label">{meta.label}</p>
                </div>
              );
            })}
          </section>
        )}

        {/* ---------- LIVE MAP ---------- */}
        <section className="panel fade-in-up">
          <div className="panel-head">
            <h2>📍 Live Tracking</h2>
            {latestLocation?.timestamp && (
              <span className="updated-at">
                Updated {new Date(latestLocation.timestamp).toLocaleTimeString()}
              </span>
            )}
          </div>

          <div className="map-wrap">
            <LiveTrackingMap
              pickupLocation={order.pickupLocation}
              dropLocation={order.dropLocation}
              agentLocation={latestLocation}
            />
          </div>

          {latestLocation && (
            <div className="coords-strip">
              <div className="coord">
                <span className="coord-label">Lat</span>
                <span className="coord-value">{Number(latestLocation.latitude).toFixed(5)}</span>
              </div>
              <div className="coord">
                <span className="coord-label">Lng</span>
                <span className="coord-value">{Number(latestLocation.longitude).toFixed(5)}</span>
              </div>
              <button
                type="button"
                className="copy-btn"
                onClick={() => copyCoords(latestLocation.latitude, latestLocation.longitude)}
              >
                📋 Copy
              </button>
            </div>
          )}
        </section>

        {/* ---------- ROUTE ---------- */}
        <section className="panel fade-in-up">
          <h2>🗺️ Route</h2>
          <div className="route-block">
            <div className="route-point">
              <span className="route-dot pickup"></span>
              <div>
                <p className="route-label">Pickup</p>
                <p className="route-address">{order.pickupLocation.address}</p>
                <p className="route-coords">
                  {order.pickupLocation.latitude}, {order.pickupLocation.longitude}
                </p>
              </div>
            </div>
            <div className="route-line"></div>
            <div className="route-point">
              <span className="route-dot drop"></span>
              <div>
                <p className="route-label">Drop-off</p>
                <p className="route-address">{order.dropLocation.address}</p>
                <p className="route-coords">
                  {order.dropLocation.latitude}, {order.dropLocation.longitude}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- AGENT ---------- */}
        <section className="panel fade-in-up">
          <h2>🛵 Delivery Agent</h2>

          {order.deliveryAgent ? (
            <div className="agent-card">
              <div className="agent-avatar">
                {order.deliveryAgent.name?.[0]?.toUpperCase() || "A"}
              </div>
              <div className="agent-info">
                <strong>{order.deliveryAgent.name}</strong>
                <p>{order.deliveryAgent.email}</p>
                {order.deliveryAgent.phone && (
                  <a href={`tel:${order.deliveryAgent.phone}`} className="agent-phone">
                    📞 {order.deliveryAgent.phone}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="agent-empty">
              <div className="agent-empty-icon">⏳</div>
              <p>Waiting for a delivery agent to be assigned...</p>
            </div>
          )}
        </section>

        {/* ---------- TIMELINE ---------- */}
        <section className="panel fade-in-up">
          <h2>🕓 Status Timeline</h2>

          {statusHistory.length === 0 ? (
            <p className="muted">No status history available.</p>
          ) : (
            <div className="timeline">
              {statusHistory.map((log, idx) => {
                const meta = getStatus(log.status);
                return (
                  <div key={log._id} className="timeline-item" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <div className="timeline-marker" style={{ background: meta.color }}>
                      {meta.icon}
                    </div>
                    <div className="timeline-body">
                      <div className="timeline-top">
                        <strong style={{ color: meta.color }}>{meta.label}</strong>
                        <span className="timeline-time">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {log.changedBy && (
                        <p className="timeline-by">Updated by {log.changedBy.name}</p>
                      )}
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
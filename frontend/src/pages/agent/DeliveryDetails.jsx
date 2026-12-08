import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import orderService from "../../services/orderService";
import AgentLocationTracker from "../../components/agent/AgentLocationTracker";
import "./css/DeliveryDetails.css";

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

// Map the *next* action to nicer visuals
const NEXT_ACTION = {
  placed:     { next: "picked_up",  label: "Mark as Picked Up", icon: "🛵", variant: "pickup" },
  picked_up:  { next: "in_transit", label: "Start Delivery",    icon: "🚚", variant: "transit" },
  in_transit: { next: "delivered",  label: "Mark as Delivered", icon: "✅", variant: "delivered" },
};

function DeliveryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelivered, setConfirmDelivered] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await orderService.getAgentOrderById(id);
        setOrder(result.data.order);
      } catch (error) {
        console.error("Failed to load delivery:", error);
        setError(error.response?.data?.message || "Failed to load delivery");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  const handleStatusUpdate = async (nextStatus) => {
    try {
      setUpdatingStatus(true);
      setError("");

      const result = await orderService.updateAgentOrderStatus(id, nextStatus);
      setOrder(result.data.order);
      setConfirmDelivered(false);
    } catch (error) {
      console.error("Failed to update delivery status:", error);
      setError(error.response?.data?.message || "Failed to update delivery status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Ask for confirmation before final delivery
  const handlePrimaryAction = (nextStatus) => {
    if (nextStatus === "delivered") {
      setConfirmDelivered(true);
      return;
    }
    handleStatusUpdate(nextStatus);
  };

  const openInMaps = (lat, lng) => {
    if (!lat || !lng) return;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, "_blank");
  };

  // ---- Guards ----
  if (loading) {
    return (
      <div className="dd-page">
        <div className="dd-container">
          <div className="skeleton skeleton-back"></div>
          <div className="skeleton skeleton-hero"></div>
          <div className="skeleton skeleton-row"></div>
          <div className="skeleton skeleton-action"></div>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="dd-page">
        <div className="dd-container error-state">
          <div className="error-icon">⚠️</div>
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate("/agent/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="dd-page">
        <div className="dd-container error-state">
          <div className="error-icon">🔍</div>
          <h2>Delivery not found</h2>
          <button className="btn btn-primary" onClick={() => navigate("/agent/dashboard")}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const status = getStatus(order.status);
  const nextAction = NEXT_ACTION[order.status];
  const trackingEnabled = order.status === "picked_up" || order.status === "in_transit";

  return (
    <div className="dd-page">
      <div className="dd-container">
        {/* ---------- BACK ---------- */}
        <button className="back-btn fade-in-up" onClick={() => navigate("/agent/dashboard")}>
          ← Back to Dashboard
        </button>

        {/* ---------- STATUS HERO ---------- */}
        <section
          className="dd-hero fade-in-up"
          style={{
            borderColor: `${status.color}55`,
            background: `linear-gradient(135deg, ${status.color}18, #121a2e 60%)`,
          }}
        >
          <div className="hero-left">
            <div
              className="hero-icon"
              style={{ background: `${status.color}22`, color: status.color }}
            >
              {status.icon}
            </div>
            <div>
              <p className="hero-order">Order #{order.orderNumber}</p>
              <h1 style={{ color: status.color }}>{status.label}</h1>
              <p className="hero-agent">
                Assigned to <strong>{user?.name}</strong>
              </p>
            </div>
          </div>

          {trackingEnabled && (
            <div className="gps-pill live">
              <span className="live-dot"></span>
              GPS active
            </div>
          )}
        </section>

        {/* ---------- CUSTOMER CARD ---------- */}
        <section className="panel fade-in-up">
          <h2>👤 Customer</h2>
          {order.customer ? (
            <div className="customer-card">
              <div className="customer-avatar">
                {order.customer.name?.[0]?.toUpperCase() || "C"}
              </div>
              <div className="customer-info">
                <strong>{order.customer.name}</strong>
                <p>{order.customer.email}</p>
                {order.customer.phone && (
                  <a href={`tel:${order.customer.phone}`} className="contact-link">
                    📞 {order.customer.phone}
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="muted">No customer details available.</p>
          )}
        </section>

        {/* ---------- ROUTE ---------- */}
        <section className="panel fade-in-up">
          <h2>🗺️ Route</h2>
          <div className="route-block">
            <div className="route-point">
              <span className="route-dot pickup"></span>
              <div className="route-info">
                <p className="route-label">Pickup</p>
                <p className="route-address">{order.pickupLocation.address}</p>
              </div>
              <button
                className="maps-btn"
                onClick={() =>
                  openInMaps(order.pickupLocation.latitude, order.pickupLocation.longitude)
                }
                title="Open in Google Maps"
              >
                📍
              </button>
            </div>

            <div className="route-line"></div>

            <div className="route-point">
              <span className="route-dot drop"></span>
              <div className="route-info">
                <p className="route-label">Drop-off</p>
                <p className="route-address">{order.dropLocation.address}</p>
              </div>
              <button
                className="maps-btn"
                onClick={() =>
                  openInMaps(order.dropLocation.latitude, order.dropLocation.longitude)
                }
                title="Open in Google Maps"
              >
                📍
              </button>
            </div>
          </div>
        </section>

        {/* ---------- LOCATION TRACKER ---------- */}
        <section className="panel fade-in-up tracker-panel">
          <div className="panel-head">
            <h2>🛰️ Live Location Sharing</h2>
            <span className={`tracker-pill ${trackingEnabled ? "active" : "idle"}`}>
              {trackingEnabled ? "Sharing" : "Idle"}
            </span>
          </div>

          <p className="tracker-hint">
            {trackingEnabled
              ? "Your location is being shared with the customer in real time."
              : "Location sharing starts automatically after you pick up the order."}
          </p>

          <AgentLocationTracker
            orderId={order._id}
            enabled={order.status === "picked_up" || order.status === "in_transit"}
          />
        </section>

        {/* ---------- ACTIONS ---------- */}
        <section className="panel fade-in-up action-panel">
          <h2>⚡ Delivery Actions</h2>

          {error && (
            <div className="inline-error">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {nextAction && !confirmDelivered && (
            <button
              className={`action-btn action-${nextAction.variant}`}
              disabled={updatingStatus}
              onClick={() => handlePrimaryAction(nextAction.next)}
            >
              {updatingStatus ? (
                <>
                  <span className="spinner"></span> Updating...
                </>
              ) : (
                <>
                  <span className="action-icon">{nextAction.icon}</span>
                  {nextAction.label}
                </>
              )}
            </button>
          )}

          {confirmDelivered && (
            <div className="confirm-box">
              <p>Have you handed the order to the customer?</p>
              <div className="confirm-actions">
                <button
                  className="btn btn-ghost"
                  onClick={() => setConfirmDelivered(false)}
                  disabled={updatingStatus}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-success"
                  onClick={() => handleStatusUpdate("delivered")}
                  disabled={updatingStatus}
                >
                  {updatingStatus ? (
                    <>
                      <span className="spinner"></span> Confirming...
                    </>
                  ) : (
                    "Yes, Delivered"
                  )}
                </button>
              </div>
            </div>
          )}

          {order.status === "delivered" && (
            <div className="completed-banner">
              <span className="completed-icon">🎉</span>
              <div>
                <strong>Delivery completed</strong>
                <p>Great job! The order has been handed to the customer.</p>
              </div>
            </div>
          )}

          {!nextAction && order.status !== "delivered" && (
            <p className="muted">No action available for status "{order.status}".</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default DeliveryDetails;
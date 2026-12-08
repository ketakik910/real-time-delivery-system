import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import orderService from "../../services/orderService";
import userService from "../../services/userService";
import "./css/AdminOrderDetails.css";

function AdminOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [assigning, setAssigning] = useState(false);

  const [copiedKey, setCopiedKey] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await orderService.getAdminOrderById(id);
        setOrder(result.data.order);
      } catch (error) {
        console.error("Failed to load admin order:", error);
        setError(error.response?.data?.message || "Failed to load order");
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [id]);

  useEffect(() => {
    const loadAgents = async () => {
      try {
        const result = await userService.getDeliveryAgents();
        setAgents(result.data.users || result.data.agents || []);
      } catch (error) {
        console.error("Failed to load delivery agents:", error);
      }
    };
    loadAgents();
  }, []);

  const handleAssignAgent = async () => {
    if (!selectedAgent) return;
    try {
      setAssigning(true);
      setError("");
      const result = await orderService.assignDeliveryAgent(id, selectedAgent);
      setOrder(result.data.order);
      setSelectedAgent("");
    } catch (error) {
      console.error("Failed to assign delivery agent:", error);
      setError(error.response?.data?.message || "Failed to assign delivery agent");
    } finally {
      setAssigning(false);
    }
  };

  const copyToClipboard = async (text, key) => {
 
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1400);
   
  };

  const openInMaps = (loc) => {
    if (loc?.latitude == null || loc?.longitude == null) return;
    window.open(
      `https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const timeline = useMemo(() => {
    if (!order) return [];
    const items = [
      { key: "created", label: "Order placed", at: order.createdAt, tone: "blue" },
    ];
    if (order.pickedUpAt) {
      items.push({ key: "picked", label: "Picked up", at: order.pickedUpAt, tone: "amber" });
    }
    if (order.deliveredAt) {
      items.push({ key: "delivered", label: "Delivered", at: order.deliveredAt, tone: "green" });
    }
    return items;
  }, [order]);

  if (loading) {
    return (
      <div className="ad-page">
        <div className="od-container">
          <div className="skeleton skeleton-header" />
          <div className="skeleton skeleton-map" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ad-page">
        <div className="od-container">
          <div className="error-box fade-in-down">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
          <button className="btn btn-ghost" style={{ marginTop: 14 }} onClick={() => navigate("/admin/dashboard")}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="ad-page">
        <div className="od-container">
          <div className="empty-inline">
            <span>📭</span>
            <span>Order not found.</span>
          </div>
        </div>
      </div>
    );
  }

  const statusKey = (order.status || "unknown").replace(/\s+/g, "-").toLowerCase();
  const isUnassigned = !order.deliveryAgent;

  return (
    <div className="ad-page">
      <div className="od-container">
        {/* Breadcrumb */}
        {/* <nav className="od-crumb fade-in-down">
          <button className="od-crumb-link" onClick={() => navigate("/admin/dashboard")}>
            Dashboard
          </button>
          <span className="od-crumb-sep">/</span>
          <button className="od-crumb-link" onClick={() => navigate("/admin/orders")}>
            Orders
          </button>
          <span className="od-crumb-sep">/</span>
          <span className="od-crumb-current">#{order.orderNumber}</span>
        </nav> */}

        {/* Page header */}
        <header className="od-head fade-in-down">
          <div className="od-head-main">
            <div className="od-title-row">
              <h1 className="od-title">Order #{order.orderNumber}</h1>
              <span className={`status-badge st-${statusKey}`}>
                <span className="status-dot" />
                {order.status}
              </span>
            </div>
            <p className="od-subtitle">
              Placed {new Date(order.createdAt).toLocaleString()} · {formatAge(order.createdAt)} ago
            </p>
          </div>

          <div className="od-head-actions">
            <button className="btn btn-ghost" onClick={() => navigate("/admin/dashboard")}>
              ← Back
            </button>
          </div>
        </header>

        {/* Two-column layout */}
        <div className="od-layout">
          {/* ---------- MAIN ---------- */}
          <div className="od-main">
            {/* Route section */}
            <section className="od-section fade-in-up">
              <div className="od-section-head">
                <h2 className="od-section-title">Route</h2>
                <span className="od-section-hint">Click a stop to view on map</span>
              </div>

              <div className="od-route">
                <div className="od-route-row">
                  <span className="od-route-badge badge-a">A</span>
                  <div className="od-route-body">
                    <div className="od-route-labels">
                      <span className="od-route-kicker">Pickup</span>
                      <div className="od-route-actions">
                        <button
                          className="od-icon-btn"
                          onClick={() =>
                            copyToClipboard(
                              `${order.pickupLocation?.latitude},${order.pickupLocation?.longitude}`,
                              "pickup"
                            )
                          }
                          title="Copy coordinates"
                        >
                          {copiedKey === "pickup" ? "✓" : "📋"}
                        </button>
                        <button
                          className="od-icon-btn"
                          onClick={() => openInMaps(order.pickupLocation)}
                          title="Open in Maps"
                        >
                          🗺
                        </button>
                      </div>
                    </div>
                    <p className="od-route-address">{order.pickupLocation?.address || "—"}</p>
                    <code className="od-route-coords">
                      {order.pickupLocation?.latitude ?? "—"}, {order.pickupLocation?.longitude ?? "—"}
                    </code>
                  </div>
                </div>

                <div className="od-route-connector" aria-hidden="true" />

                <div className="od-route-row">
                  <span className="od-route-badge badge-b">B</span>
                  <div className="od-route-body">
                    <div className="od-route-labels">
                      <span className="od-route-kicker">Drop</span>
                      <div className="od-route-actions">
                        <button
                          className="od-icon-btn"
                          onClick={() =>
                            copyToClipboard(
                              `${order.dropLocation?.latitude},${order.dropLocation?.longitude}`,
                              "drop"
                            )
                          }
                          title="Copy coordinates"
                        >
                          {copiedKey === "drop" ? "✓" : "📋"}
                        </button>
                        <button
                          className="od-icon-btn"
                          onClick={() => openInMaps(order.dropLocation)}
                          title="Open in Maps"
                        >
                          🗺
                        </button>
                      </div>
                    </div>
                    <p className="od-route-address">{order.dropLocation?.address || "—"}</p>
                    <code className="od-route-coords">
                      {order.dropLocation?.latitude ?? "—"}, {order.dropLocation?.longitude ?? "—"}
                    </code>
                  </div>
                </div>
              </div>
            </section>

            {/* People section */}
            <section className="od-section fade-in-up">
              <div className="od-section-head">
                <h2 className="od-section-title">People</h2>
              </div>

              <div className="od-people-grid">
                <div className="od-person-card">
                  <div className="od-person-head">
                    <span className="od-avatar od-avatar-cust">
                      {(order.customer?.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <span className="od-person-role">Customer</span>
                  </div>
                  <p className="od-person-name">{order.customer?.name || "Unknown"}</p>
                  <p className="od-person-email">{order.customer?.email || "—"}</p>
                </div>

                <div className="od-person-card">
                  <div className="od-person-head">
                    <span className="od-avatar od-avatar-agent">
                      {(order.deliveryAgent?.name || "?").charAt(0).toUpperCase()}
                    </span>
                    <span className="od-person-role">Delivery Agent</span>
                  </div>
                  {order.deliveryAgent ? (
                    <>
                      <p className="od-person-name">{order.deliveryAgent.name}</p>
                      <p className="od-person-email">{order.deliveryAgent.email}</p>
                    </>
                  ) : (
                    <>
                      <p className="od-person-name od-muted">Not assigned</p>
                      <p className="od-person-email od-muted">Assign below to start</p>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* Assign section */}
            {isUnassigned && order.status === "placed" && (
              <section className="od-section od-section-highlight fade-in-up">
                <div className="od-section-head">
                  <h2 className="od-section-title">Assign delivery agent</h2>
                  <span className="od-section-hint">Required to start this order</span>
                </div>

                <div className="od-assign-row">
                  <select
                    className="status-select"
                    value={selectedAgent}
                    onChange={(e) => setSelectedAgent(e.target.value)}
                  >
                    <option value="">Select delivery agent</option>
                    {agents.map((agent) => (
                      <option key={agent._id} value={agent._id}>
                        {agent.name} — {agent.email}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-primary"
                    disabled={!selectedAgent || assigning}
                    onClick={handleAssignAgent}
                  >
                    {assigning ? "Assigning…" : "Assign Agent"}
                  </button>
                </div>
              </section>
            )}
          </div>

          {/* ---------- SIDEBAR ---------- */}
          <aside className="od-side">
            <section className="od-side-card fade-in-up">
              <h3 className="od-side-title">Details</h3>

              <div className="od-kv">
                <span className="od-kv-label">Order ID</span>
                <span className="od-kv-value od-mono">
                  {String(order._id).slice(-10).toUpperCase()}
                </span>
              </div>
              <div className="od-kv">
                <span className="od-kv-label">Status</span>
                <span className="od-kv-value">{order.status}</span>
              </div>
              <div className="od-kv">
                <span className="od-kv-label">Created</span>
                <span className="od-kv-value">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              {order.pickedUpAt && (
                <div className="od-kv">
                  <span className="od-kv-label">Picked up</span>
                  <span className="od-kv-value">{new Date(order.pickedUpAt).toLocaleDateString()}</span>
                </div>
              )}
              {order.deliveredAt && (
                <div className="od-kv">
                  <span className="od-kv-label">Delivered</span>
                  <span className="od-kv-value">{new Date(order.deliveredAt).toLocaleDateString()}</span>
                </div>
              )}
            </section>

            <section className="od-side-card fade-in-up">
              <h3 className="od-side-title">Activity</h3>

              <ul className="od-timeline">
                {timeline.map((item) => (
                  <li key={item.key} className={`od-tl-item tone-${item.tone}`}>
                    <span className="od-tl-dot" />
                    <div className="od-tl-body">
                      <p className="od-tl-label">{item.label}</p>
                      <p className="od-tl-time">{new Date(item.at).toLocaleString()}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function formatAge(dateStr) {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m`;
  const days = Math.floor(hrs / 24);
  return `${days}d ${hrs % 24}h`;
}

export default AdminOrderDetails;
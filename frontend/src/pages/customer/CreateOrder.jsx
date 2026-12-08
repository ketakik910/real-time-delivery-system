import { useState } from "react";
import { useNavigate } from "react-router-dom";
import orderService from "../../services/orderService";
import "../../css/CreateOrder.css";

const initialLocation = {
  address: "",
  latitude: "",
  longitude: "",
};

function CreateOrder() {
  const navigate = useNavigate();

  const [pickupLocation, setPickupLocation] = useState(initialLocation);
  const [dropLocation, setDropLocation] = useState(initialLocation);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useMyLocation, setUseMyLocation] = useState(false);

  const handleLocationChange = (type, field, value) => {
    console.log(useMyLocation);
    if (type === "pickup") {
      setPickupLocation((previous) => ({
        ...previous,
        [field]: value,
      }));
    } else {
      setDropLocation((previous) => ({
        ...previous,
        [field]: value,
      }));
    }
  };

  // Auto-fill pickup coords from browser geolocation
  const fillPickupFromGeo = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPickupLocation((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        setUseMyLocation(true);
      },
      (err) => {
        console.error("Geolocation error:", err);
        setError("Unable to fetch your location. Please enter it manually.");
      }
    );
  };

  // Quick swap pickup <-> drop
  const swapLocations = () => {
    setPickupLocation(dropLocation);
    setDropLocation(pickupLocation);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const orderData = {
        pickupLocation: {
          address: pickupLocation.address,
          latitude: Number(pickupLocation.latitude),
          longitude: Number(pickupLocation.longitude),
        },
        dropLocation: {
          address: dropLocation.address,
          latitude: Number(dropLocation.latitude),
          longitude: Number(dropLocation.longitude),
        },
      };
      
      const result = await orderService.createOrder(orderData);

      console.log("Created order:", result);

      const orderId = result.data.order._id;

      navigate(`/orders/${orderId}`);
    } catch (error) {
      console.error("Create order error:", error);

      setError(
        error.response?.data?.message || "Failed to create order"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="co-page">
      <div className="co-container">
        {/* ---------- HEADER ---------- */}
        <header className="co-header fade-in-up">
          <button className="back-btn" onClick={() => navigate(-1)} type="button">
            ← Back
          </button>
          <div>
            <h1>Create New Order</h1>
            <p className="co-subtitle">
              Enter pickup and drop-off details to place your delivery request.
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

        <form onSubmit={handleSubmit} className="co-form">
          <div className="co-grid">
            {/* ---------- PICKUP ---------- */}
            <section className="location-card pickup-card fade-in-up">
              <div className="location-head">
                <div className="location-title">
                  <span className="pin pin-pickup">A</span>
                  <h2>Pickup Location</h2>
                </div>
                <button
                  type="button"
                  className="geo-btn"
                  onClick={fillPickupFromGeo}
                  title="Use my current location"
                >
                  📍 Use my location
                </button>
              </div>

              <div className="form-group">
                <label htmlFor="pickup-address">Address</label>
                <input
                  id="pickup-address"
                  type="text"
                  placeholder="e.g. 123 Main St, Springfield"
                  value={pickupLocation.address}
                  onChange={(e) =>
                    handleLocationChange("pickup", "address", e.target.value)
                  }
                  required
                  disabled={loading}
                />
              </div>

              <div className="coord-row">
                <div className="form-group">
                  <label htmlFor="pickup-lat">Latitude</label>
                  <input
                    id="pickup-lat"
                    type="number"
                    step="any"
                    placeholder="e.g. 40.7128"
                    value={pickupLocation.latitude}
                    onChange={(e) =>
                      handleLocationChange("pickup", "latitude", e.target.value)
                    }
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="pickup-lng">Longitude</label>
                  <input
                    id="pickup-lng"
                    type="number"
                    step="any"
                    placeholder="e.g. -74.0060"
                    value={pickupLocation.longitude}
                    onChange={(e) =>
                      handleLocationChange("pickup", "longitude", e.target.value)
                    }
                    required
                    disabled={loading}
                  />
                </div>
              </div>
            </section>

            {/* ---------- SWAP BUTTON ---------- */}
            <div className="swap-wrapper fade-in-up">
              <button
                type="button"
                className="swap-btn"
                onClick={swapLocations}
                title="Swap pickup and drop"
              >
                ⇅
              </button>
            </div>

            {/* ---------- DROP ---------- */}
            <section className="location-card drop-card fade-in-up">
              <div className="location-head">
                <div className="location-title">
                  <span className="pin pin-drop">B</span>
                  <h2>Drop Location</h2>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="drop-address">Address</label>
                <input
                  id="drop-address"
                  type="text"
                  placeholder="e.g. 456 Oak Ave, Springfield"
                  value={dropLocation.address}
                  onChange={(e) =>
                    handleLocationChange("drop", "address", e.target.value)
                  }
                  required
                  disabled={loading}
                />
              </div>

              <div className="coord-row">
                <div className="form-group">
                  <label htmlFor="drop-lat">Latitude</label>
                  <input
                    id="drop-lat"
                    type="number"
                    step="any"
                    placeholder="e.g. 40.7580"
                    value={dropLocation.latitude}
                    onChange={(e) =>
                      handleLocationChange("drop", "latitude", e.target.value)
                    }
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="drop-lng">Longitude</label>
                  <input
                    id="drop-lng"
                    type="number"
                    step="any"
                    placeholder="e.g. -73.9855"
                    value={dropLocation.longitude}
                    onChange={(e) =>
                      handleLocationChange("drop", "longitude", e.target.value)
                    }
                    required
                    disabled={loading}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* ---------- PREVIEW STRIP ---------- */}
          {(pickupLocation.address || dropLocation.address) && (
            <div className="route-preview fade-in-up">
              <div className="preview-point">
                <span className="route-dot pickup"></span>
                <span>{pickupLocation.address || "Pickup not set"}</span>
              </div>
              <div className="preview-divider">
                <span>→</span>
              </div>
              <div className="preview-point">
                <span className="route-dot drop"></span>
                <span>{dropLocation.address || "Drop not set"}</span>
              </div>
            </div>
          )}

          {/* ---------- SUBMIT ---------- */}
          <div className="co-actions fade-in-up">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-hover-lift" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span> Creating Order...
                </>
              ) : (
                <>Place Order →</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateOrder;
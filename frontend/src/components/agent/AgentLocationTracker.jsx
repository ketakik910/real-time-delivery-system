import { useEffect, useRef, useState } from "react";
import connectSocket from "../../services/socketService";

function AgentLocationTracker({ orderId, enabled }) {
  const socketRef = useRef(null);
  const watchIdRef = useRef(null);

  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState("");

  // Reset display state when the tracking inputs change.
  // This is derived UI state, so avoid doing this in the
  // external-system effect below.
  const isReady = enabled && Boolean(orderId);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    let socket = null;
    let cancelled = false;
    let watchId = null;

    // Geolocation is not available.
    // Don't call setState synchronously here.
    if (!navigator.geolocation) {
      queueMicrotask(() => {
        if (!cancelled) {
          setError("Geolocation is not supported by this browser.");
        }
      });

      return () => {
        cancelled = true;
      };
    }

    try {
      socket = connectSocket();
      socketRef.current = socket;

      const handleLocation = (position) => {
        if (cancelled) {
          return;
        }

        const { latitude, longitude } = position.coords;

        console.log("Agent GPS location:", {
          latitude,
          longitude,
        });

        socket.emit("location:update", {
          orderId,
          latitude,
          longitude,
        });

        setTracking(true);
        setError("");
      };

      const handleLocationError = (geoError) => {
        if (cancelled) {
          return;
        }

        console.error("GPS error:", geoError);

        setTracking(false);

        switch (geoError.code) {
          case 1:
            setError("Location permission was denied.");
            break;

          case 2:
            setError("Unable to determine your location.");
            break;

          case 3:
            setError("Location request timed out.");
            break;

          default:
            setError("Unable to access your location.");
        }
      };

      const startLocationTracking = () => {
        if (cancelled) {
          return;
        }

        console.log(
          "Agent tracking socket connected:",
          socket.id
        );

        watchId = navigator.geolocation.watchPosition(
          handleLocation,
          handleLocationError,
          {
            enableHighAccuracy: true,
            maximumAge: 5000,
            timeout: 10000,
          }
        );

        watchIdRef.current = watchId;
      };

      const handleLocationUpdateSuccess = (data) => {
        if (cancelled) {
          return;
        }

        console.log("Location update accepted:", data);
      };

      const handleLocationErrorFromServer = (data) => {
        if (cancelled) {
          return;
        }

        console.error("Location update rejected:", data);

        setError(
          data?.message || "Location update failed."
        );
      };

      const handleSocketError = (socketError) => {
        if (cancelled) {
          return;
        }

        console.error(
          "Tracking socket error:",
          socketError.message
        );

        setTracking(false);
        setError("Unable to connect to tracking server.");
      };

      socket.on("connect", startLocationTracking);

      socket.on(
        "location:update:success",
        handleLocationUpdateSuccess
      );

      socket.on(
        "location:error",
        handleLocationErrorFromServer
      );

      socket.on("connect_error", handleSocketError);

      // Socket may already be connected.
      if (socket.connected) {
        startLocationTracking();
      }

      return () => {
        cancelled = true;

        if (watchId !== null) {
          navigator.geolocation.clearWatch(watchId);
          watchId = null;
        }

        watchIdRef.current = null;

        socket.off("connect", startLocationTracking);

        socket.off(
          "location:update:success",
          handleLocationUpdateSuccess
        );

        socket.off(
          "location:error",
          handleLocationErrorFromServer
        );

        socket.off(
          "connect_error",
          handleSocketError
        );

        socket.disconnect();

        if (socketRef.current === socket) {
          socketRef.current = null;
        }
      };
    } catch (err) {
      console.error(
        "Failed to initialize tracking:",
        err
      );

      // Defer the state update so it isn't a synchronous
      // state update inside the effect body.
      queueMicrotask(() => {
        if (!cancelled) {
          setError("Unable to start location tracking.");
        }
      });

      return () => {
        cancelled = true;

        if (watchId !== null) {
          navigator.geolocation.clearWatch(watchId);
        }

        if (socket) {
          socket.disconnect();
        }

        if (socketRef.current === socket) {
          socketRef.current = null;
        }
      };
    }
  }, [enabled, orderId]); //isReady is derived state, so we don't include it in the dependency array.

  if (!enabled) {
    return null;
  }

  if (!orderId) {
    return (
      <section>
        <h2>Live Location Tracking</h2>
        <p>Waiting for an order...</p>
      </section>
    );
  }

  return (
    <section>
      <h2>Live Location Tracking</h2>

      {tracking ? (
        <p>🟢 Location tracking is active.</p>
      ) : (
        <p>🟡 Waiting for location...</p>
      )}

      {error && <p>{error}</p>}
    </section>
  );
}

export default AgentLocationTracker;

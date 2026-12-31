import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "./css/AdminLiveMap.css";

// CARTO key — falls back to OSM if not set (no watermark, no blank tiles)
const CARTO_KEY = import.meta.env?.VITE_CARTO_KEY || "";

// Accepts every common coordinate shape from the backend
function normalizeLatLng(loc) {
  if (!loc) return null;
  if (loc.latitude != null && loc.longitude != null) {
    const la = Number(loc.latitude), lo = Number(loc.longitude);
    return Number.isFinite(la) && Number.isFinite(lo) ? [la, lo] : null;
  }
  if (loc.lat != null && loc.lng != null) {
    const la = Number(loc.lat), lo = Number(loc.lng);
    return Number.isFinite(la) && Number.isFinite(lo) ? [la, lo] : null;
  }
  if (Array.isArray(loc.coordinates) && loc.coordinates.length === 2) {
    const lo = Number(loc.coordinates[0]), la = Number(loc.coordinates[1]);
    return Number.isFinite(la) && Number.isFinite(lo) ? [la, lo] : null;
  }
  if (typeof loc === "string") {
    const parts = loc.split(",").map((p) => Number(p.trim()));
    if (parts.length === 2 && parts.every(Number.isFinite)) return parts;
  }
  return null;
}

const createAgentIcon = () =>
  L.divIcon({
    html: `<div class="pin-l pin-agent">🛵</div>`,
    className: "custom-pin",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });

const createPickupIcon = () =>
  L.divIcon({
    html: `<div class="pin-l pin-pickup-l">A</div>`,
    className: "custom-pin",
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });

const createDropIcon = () =>
  L.divIcon({
    html: `<div class="pin-l pin-drop-l">B</div>`,
    className: "custom-pin",
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });

const buildClusterIcon = (cluster) => {
  const count = cluster.getChildCount();
  let size = "small";
  if (count >= 10) size = "large";
  else if (count >= 5) size = "medium";
  return L.divIcon({
    html: `<div class="cluster-inner"><span>${count}</span></div>`,
    className: `custom-cluster custom-cluster-${size}`,
    iconSize: L.point(40, 40),
  });
};

function AdminLiveMap({ orders = [], liveLocations = {} }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const clusterGroupRef = useRef(null);
  const agentMarkersRef = useRef({});
  const staticMarkersRef = useRef({});
  const hasFittedRef = useRef(false);

  // ---------- Init map ----------
  useEffect(() => {
    if (mapRef.current || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      zoomControl: true,
      attributionControl: true,
      preferCanvas: true,
    });

    // Light basemap — Voyager if key present, OSM otherwise
    const cartoUrl = CARTO_KEY
      ? `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`
      : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

    L.tileLayer(cartoUrl, {
      attribution: CARTO_KEY
        ? '&copy; <a href="https://www.openstreetmap.org/">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
        : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      subdomains: CARTO_KEY ? "abcd" : undefined,
      maxZoom: 20,
    }).addTo(map);

    const clusterGroup = L.markerClusterGroup({
      maxClusterRadius: 60,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      disableClusteringAtZoom: 17,
      iconCreateFunction: buildClusterIcon,
    });

    map.addLayer(clusterGroup);
    mapRef.current = map;
    clusterGroupRef.current = clusterGroup;

    // ResizeObserver ensures tiles render even when parent layout settles late
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(mapContainerRef.current);
    setTimeout(() => map.invalidateSize(), 200);
    setTimeout(() => map.invalidateSize(), 600);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      clusterGroupRef.current = null;
      agentMarkersRef.current = {};
      staticMarkersRef.current = {};
      hasFittedRef.current = false;
    };
  }, []);

  // ---------- Static markers (A/B pins) ----------
  useEffect(() => {
    const map = mapRef.current;
    const clusterGroup = clusterGroupRef.current;
    if (!map || !clusterGroup) return;

    const activeIds = new Set(orders.map((o) => o._id));

    Object.keys(staticMarkersRef.current).forEach((orderId) => {
      if (!activeIds.has(orderId)) {
        const { pickup, drop } = staticMarkersRef.current[orderId] || {};
        if (pickup) clusterGroup.removeLayer(pickup);
        if (drop) clusterGroup.removeLayer(drop);
        delete staticMarkersRef.current[orderId];
      }
    });

    orders.forEach((order) => {
      if (staticMarkersRef.current[order._id]) return;

      const pickupLL = normalizeLatLng(order.pickupLocation);
      const dropLL = normalizeLatLng(order.dropLocation);
      if (!pickupLL && !dropLL) {
        console.warn("[AdminLiveMap] no coords for order:", order._id);
        return;
      }

      const pair = {};

      if (pickupLL) {
        const m = L.marker(pickupLL, {
          icon: createPickupIcon(),
          title: `Pickup · ${order.orderNumber}`,
        });
        m.bindPopup(
          `<div class="map-popup"><strong>#${order.orderNumber}</strong><p>🏪 ${order.pickupLocation?.address || ""}</p></div>`
        );
        clusterGroup.addLayer(m);
        pair.pickup = m;
      }

      if (dropLL) {
        const m = L.marker(dropLL, {
          icon: createDropIcon(),
          title: `Drop · ${order.orderNumber}`,
        });
        m.bindPopup(
          `<div class="map-popup"><strong>#${order.orderNumber}</strong><p>🏠 ${order.dropLocation?.address || ""}</p></div>`
        );
        clusterGroup.addLayer(m);
        pair.drop = m;
      }

      staticMarkersRef.current[order._id] = pair;
    });
  }, [orders]);

  // ---------- Agent markers (live) ----------
  useEffect(() => {
    const map = mapRef.current;
    const clusterGroup = clusterGroupRef.current;
    if (!map || !clusterGroup) return;

    Object.keys(agentMarkersRef.current).forEach((orderId) => {
      if (!liveLocations[orderId]) {
        clusterGroup.removeLayer(agentMarkersRef.current[orderId]);
        delete agentMarkersRef.current[orderId];
      }
    });

    Object.entries(liveLocations).forEach(([orderId, loc]) => {
      const latlng = normalizeLatLng(loc);
      if (!latlng) return;

      const existing = agentMarkersRef.current[orderId];
      if (existing) {
        existing.setLatLng(latlng);
      } else {
        const m = L.marker(latlng, { icon: createAgentIcon() });
        m.bindPopup(
          `<div class="map-popup"><strong>Agent on the way</strong><p>📍 ${latlng[0].toFixed(5)}, ${latlng[1].toFixed(5)}</p></div>`
        );
        clusterGroup.addLayer(m);
        agentMarkersRef.current[orderId] = m;
      }
    });
  }, [liveLocations]);

  // ---------- Fit bounds on first data ----------
  useEffect(() => {
    const map = mapRef.current;
    const clusterGroup = clusterGroupRef.current;
    if (!map || !clusterGroup || hasFittedRef.current) return;

    const layers = clusterGroup.getLayers();
    if (layers.length === 0) return;

    const bounds = L.latLngBounds(
      layers.map((m) => m.getLatLng()).filter(Boolean)
    );
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      hasFittedRef.current = true;
    }
  }, [liveLocations, orders]);

  // ---------- External "fit-orders" event ----------
  useEffect(() => {
    const map = mapRef.current;
    const clusterGroup = clusterGroupRef.current;
    if (!map || !clusterGroup) return;

    const handleFit = () => {
      const layers = clusterGroup.getLayers();
      if (layers.length === 0) return;
      const bounds = L.latLngBounds(
        layers.map((m) => m.getLatLng()).filter(Boolean)
      );
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      }
    };

    const el = map.getContainer();
    el.addEventListener("fit-orders", handleFit);
    return () => el.removeEventListener("fit-orders", handleFit);
  }, []);

  return <div ref={mapContainerRef} className="admin-live-map" />;
}

export default AdminLiveMap;

import { useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../customer/LiveTrackingMap.css";

const CARTO_KEY = import.meta.env.VITE_CARTO_KEY || "";

const TILE_URL = CARTO_KEY
  ? `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`
  : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const TILE_ATTRIBUTION = CARTO_KEY
  ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const getCoordinates = (location) => {
  if (!location) return null;

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return [latitude, longitude];
};

const makeIcon = (type, label) =>
  L.divIcon({
    className: "",
    html: `
      <div class="sd-marker sd-${type}">
        <span>${label}</span>
      </div>
    `,
    iconSize: [34, 42],
    iconAnchor: [17, 38],
    popupAnchor: [0, -34],
  });

const createIcons = () => ({
  agent: makeIcon("agent-marker", "A"),
  pickup: makeIcon("pickup", "P"),
  drop: makeIcon("drop", "D"),
});

function MapController({ points }) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize({ animate: false });

      if (points.length === 1) {
        map.setView(points[0], 14, { animate: false });
      } else if (points.length > 1) {
        map.fitBounds(L.latLngBounds(points), {
          padding: [45, 45],
          maxZoom: 14,
          animate: false,
        });
      }
    }, 100);

    return () => window.clearTimeout(timer);
  }, [map, points]);

  return null;
}

export default function AgentMultiOrderMap({
  orders = [],
  agentLocation = null,
  selectedOrderId = null,
  onSelectOrder,
}) {
  const icons = useMemo(() => createIcons(), []);

  const activeOrders = useMemo(
    () =>
      orders.filter((order) =>
        ["placed", "picked_up", "in_transit"].includes(order.status)
      ),
    [orders]
  );

  const agentCoordinates = getCoordinates(agentLocation);

  const mapItems = useMemo(() => {
    const items = [];

    activeOrders.forEach((order) => {
      const pickup = getCoordinates(order.pickupLocation);
      const drop = getCoordinates(order.dropLocation);

      if (pickup) {
        items.push({
          id: `${order._id}-pickup`,
          order,
          type: "pickup",
          coordinates: pickup,
        });
      }

      if (drop) {
        items.push({
          id: `${order._id}-drop`,
          order,
          type: "drop",
          coordinates: drop,
        });
      }
    });

    return items;
  }, [activeOrders]);

  // Fixed dependency: agentCoordinates is used inside this memo.
  const allPoints = useMemo(() => {
    const points = mapItems.map((item) => item.coordinates);

    if (agentCoordinates) {
      points.push(agentCoordinates);
    }

    return points;
  }, [mapItems, agentCoordinates]);

  const defaultCenter = agentCoordinates || [18.5204, 73.8567];

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-2xl">
      <MapContainer
        center={defaultCenter}
        zoom={12}
        zoomControl={false}
        scrollWheelZoom
        zoomAnimation={false}
        fadeAnimation={false}
        markerZoomAnimation={false}
        className="sd-leaflet-map h-full w-full"
      >
        <TileLayer
          attribution={TILE_ATTRIBUTION}
          url={TILE_URL}
        />

        <ZoomControl position="bottomright" />

        <MapController points={allPoints} />

        {agentCoordinates && (
          <Marker
            position={agentCoordinates}
            icon={icons.agent}
          >
            <Popup>Your current location</Popup>
          </Marker>
        )}

        {mapItems.map((item) => {
          const selected =
            String(selectedOrderId) === String(item.order._id);

          const isPickup = item.type === "pickup";

          return (
            <Marker
              key={item.id}
              position={item.coordinates}
              icon={icons[item.type]}
              eventHandlers={{
                click: () => onSelectOrder?.(item.order._id),
              }}
            >
              <Popup>
                <div className="min-w-[170px] text-sm">
                  <strong>
                    {isPickup
                      ? "Pickup location"
                      : "Delivery destination"}
                  </strong>

                  <p className="mt-1">
                    {item.order.orderNumber || "Delivery"}
                  </p>

                  <p className="mt-1 text-gray-600">
                    {isPickup
                      ? item.order.pickupLocation?.address
                      : item.order.dropLocation?.address}
                  </p>

                  <button
                    type="button"
                    className="mt-2 font-semibold text-indigo-600"
                    onClick={() =>
                      onSelectOrder?.(item.order._id)
                    }
                  >
                    {selected ? "Selected delivery" : "View delivery"}
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map legend */}
      <div className="absolute bottom-4 left-4 z-[500] flex flex-wrap gap-3 rounded-xl border border-white/10 bg-[#0B1120]/90 px-3 py-2 text-xs text-slate-200 shadow-xl backdrop-blur">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          Pickup
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-400" />
          Destination
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          Agent
        </span>
      </div>
    </div>
  );
}

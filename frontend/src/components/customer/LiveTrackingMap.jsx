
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
import "./LiveTrackingMap.css";

// Basemap configuration
const CARTO_KEY = import.meta.env.VITE_CARTO_KEY || "";

const TILE_URL = CARTO_KEY
  ? `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`
  : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const TILE_ATTRIBUTION = CARTO_KEY
  ? "&copy; OpenStreetMap contributors &copy; CARTO"
  : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Custom SwiftDrop markers
const createMarkerIcon = (type) => {
  const icons = {
    pickup: `
      <div class="sd-marker sd-pickup">
        <span>↑</span>
      </div>
    `,
    drop: `
      <div class="sd-marker sd-drop">
        <span>⌖</span>
      </div>
    `,
    agent: `
      <div class="sd-agent-marker">
        <span class="sd-agent-pulse"></span>
        <span class="sd-agent-core">🚚</span>
      </div>
    `,
  };

  return L.divIcon({
    className: "sd-marker-container",
    html: icons[type],
    iconSize: type === "agent" ? [48, 48] : [38, 46],
    iconAnchor: type === "agent" ? [24, 24] : [19, 43],
    popupAnchor: [0, type === "agent" ? -22 : -40],
  });
};

const pickupIcon = createMarkerIcon("pickup");
const dropIcon = createMarkerIcon("drop");
const agentIcon = createMarkerIcon("agent");

// Validate coordinates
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

// Fit map to relevant markers
function MapController({ positions }) {
  const map = useMap();

  useEffect(() => {
    if (!positions.length) return;

    const timer = requestAnimationFrame(() => {
      map.invalidateSize({
        pan: false,
        animate: false,
      });

      if (positions.length === 1) {
        map.setView(positions[0], 14, {
          animate: false,
        });
      } else {
        map.fitBounds(L.latLngBounds(positions), {
          padding: [55, 55],
          maxZoom: 15,
          animate: false,
        });
      }
    });

    return () => cancelAnimationFrame(timer);
  }, [map, positions]);

  return null;
}

function LiveTrackingMap({
  pickupLocation,
  dropLocation,
  agentLocation,
}) {
  // Memoize coordinates so their references remain stable
  // unless the corresponding location changes.
  const pickupCoordinates = useMemo(
    () => getCoordinates(pickupLocation),
    [pickupLocation]
  );

  const dropCoordinates = useMemo(
    () => getCoordinates(dropLocation),
    [dropLocation]
  );

  const agentCoordinates = useMemo(
    () => getCoordinates(agentLocation),
    [agentLocation]
  );

  const positions = useMemo(() => {
    if (!pickupCoordinates || !dropCoordinates) {
      return [];
    }

    return [
      pickupCoordinates,
      dropCoordinates,
      ...(agentCoordinates ? [agentCoordinates] : []),
    ];
  }, [pickupCoordinates, dropCoordinates, agentCoordinates]);

  if (!pickupCoordinates || !dropCoordinates) {
    return (
      <div className="sd-map-error">
        <span>Map location unavailable</span>
        <p>Pickup or drop-off coordinates are invalid.</p>
      </div>
    );
  }

  return (
    <div className="sd-map-wrapper">
      <MapContainer
        center={pickupCoordinates}
        zoom={13}
        scrollWheelZoom={true}
        zoomControl={false}
        zoomAnimation={false}
        fadeAnimation={false}
        markerZoomAnimation={false}
        className="sd-leaflet-map"
      >
        <TileLayer
          attribution={TILE_ATTRIBUTION}
          url={TILE_URL}
          subdomains={CARTO_KEY ? "abcd" : undefined}
          maxZoom={20}
        />

        <ZoomControl position="bottomright" />

        <MapController positions={positions} />

        {/* Pickup marker */}
        <Marker
          position={pickupCoordinates}
          icon={pickupIcon}
        >
          <Popup>
            <div className="sd-popup">
              <strong className="sd-popup-pickup">
                Pickup Location
              </strong>
              <p>{pickupLocation.address}</p>
            </div>
          </Popup>
        </Marker>

        {/* Drop-off marker */}
        <Marker
          position={dropCoordinates}
          icon={dropIcon}
        >
          <Popup>
            <div className="sd-popup">
              <strong className="sd-popup-drop">
                Drop-off Location
              </strong>
              <p>{dropLocation.address}</p>
            </div>
          </Popup>
        </Marker>

        {/* Live delivery-agent marker */}
        {agentCoordinates && (
          <Marker
            position={agentCoordinates}
            icon={agentIcon}
            zIndexOffset={1000}
          >
            <Popup>
              <div className="sd-popup">
                <strong className="sd-popup-agent">
                  Delivery Agent
                </strong>
                <p>
                  Last updated:{" "}
                  {agentLocation.timestamp
                    ? new Date(
                        agentLocation.timestamp
                      ).toLocaleTimeString()
                    : "Recently"}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* Map legend */}
      <div className="sd-map-legend">
        <div>
          <span className="sd-legend-dot pickup-dot" />
          Pickup
        </div>

        <div>
          <span className="sd-legend-dot drop-dot" />
          Destination
        </div>

        <div>
          <span className="sd-legend-dot agent-dot" />
          Agent
        </div>
      </div>
    </div>
  );
}

export default LiveTrackingMap;

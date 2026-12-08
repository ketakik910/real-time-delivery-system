import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function LiveTrackingMap({
  pickupLocation,
  dropLocation,
  agentLocation,
}) {
  const center = agentLocation
    ? [agentLocation.latitude, agentLocation.longitude]
    : [
        pickupLocation.latitude,
        pickupLocation.longitude,
      ];

  return (
    <div style={{ height: "500px", width: "100%" }}>
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker
          position={[
            pickupLocation.latitude,
            pickupLocation.longitude,
          ]}
        >
          <Popup>
            <strong>Pickup Location</strong>
            <br />
            {pickupLocation.address}
          </Popup>
        </Marker>

        <Marker
          position={[
            dropLocation.latitude,
            dropLocation.longitude,
          ]}
        >
          <Popup>
            <strong>Drop Location</strong>
            <br />
            {dropLocation.address}
          </Popup>
        </Marker>

        {agentLocation && (
          <Marker
            position={[
              agentLocation.latitude,
              agentLocation.longitude,
            ]}
          >
            <Popup>
              <strong>Delivery Agent</strong>
              <br />
              Last updated:{" "}
              {new Date(
                agentLocation.timestamp
              ).toLocaleTimeString()}
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}

export default LiveTrackingMap;
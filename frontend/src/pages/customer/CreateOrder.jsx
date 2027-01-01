
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Navigation,
  ArrowUpDown,
  Package,
  MapPinned,
  Crosshair,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import orderService from "../../services/orderService";

const initialLocation = {
  address: "",
  latitude: "",
  longitude: "",
};

function LocationCard({
  title,
  subtitle,
  type,
  location,
  onChange,
  // accent,
  icon: Icon,
  children,
}) {
  const isPickup = type === "pickup";

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-dark-800/80 p-5 shadow-panel sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            isPickup
              ? "bg-emerald-400/10 text-emerald-400"
              : "bg-brand-400/10 text-brand-300"
          }`}
        >
          <Icon size={21} />
        </div>

        <div>
          <h2 className="text-base font-bold text-white">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>

        <span
          className={`ml-auto rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
            isPickup
              ? "bg-emerald-400/10 text-emerald-300"
              : "bg-brand-400/10 text-brand-300"
          }`}
        >
          {isPickup ? "01" : "02"}
        </span>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor={`${type}-address`}
            className="mb-2 block text-xs font-semibold text-slate-300"
          >
            Full address <span className="text-red-400">*</span>
          </label>

          <div className="relative">
            <MapPin
              size={17}
              className="absolute left-4 top-4 text-slate-500"
            />

            <textarea
              id={`${type}-address`}
              required
              rows={3}
              value={location.address}
              onChange={(event) =>
                onChange(type, "address", event.target.value)
              }
              placeholder={
                isPickup
                  ? "Enter your complete pickup address..."
                  : "Enter your complete delivery address..."
              }
              className="w-full resize-none rounded-xl border border-white/[0.08] bg-dark-900 py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${type}-latitude`}
              className="mb-2 block text-xs font-semibold text-slate-300"
            >
              Latitude <span className="text-red-400">*</span>
            </label>

            <input
              id={`${type}-latitude`}
              type="number"
              step="any"
              required
              min="-90"
              max="90"
              value={location.latitude}
              onChange={(event) =>
                onChange(type, "latitude", event.target.value)
              }
              placeholder="e.g. 18.5204"
              className="w-full rounded-xl border border-white/[0.08] bg-dark-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/10"
            />
          </div>

          <div>
            <label
              htmlFor={`${type}-longitude`}
              className="mb-2 block text-xs font-semibold text-slate-300"
            >
              Longitude <span className="text-red-400">*</span>
            </label>

            <input
              id={`${type}-longitude`}
              type="number"
              step="any"
              required
              min="-180"
              max="180"
              value={location.longitude}
              onChange={(event) =>
                onChange(type, "longitude", event.target.value)
              }
              placeholder="e.g. 73.8567"
              className="w-full rounded-xl border border-white/[0.08] bg-dark-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/10"
            />
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}

function CreateOrder() {
  const navigate = useNavigate();

  const [pickupLocation, setPickupLocation] = useState({
    ...initialLocation,
  });

  const [dropLocation, setDropLocation] = useState({
    ...initialLocation,
  });

  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleLocationChange = (type, field, value) => {
    const setter =
      type === "pickup" ? setPickupLocation : setDropLocation;

    setter((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccessMessage("");
  };

  const fillPickupFromGeo = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location services.");
      return;
    }

    setLocationLoading(true);
    setError("");
    setSuccessMessage("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPickupLocation((previous) => ({
          ...previous,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }));

        setLocationLoading(false);
        setSuccessMessage("Pickup coordinates captured successfully.");
      },
      (geoError) => {
        const message =
          geoError.code === 1
            ? "Location permission was denied. Please allow location access."
            : geoError.code === 2
              ? "Your current location is unavailable."
              : "Location request timed out. Please try again.";

        setError(message);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const swapLocations = () => {
    setPickupLocation(dropLocation);
    setDropLocation(pickupLocation);
    setError("");
    setSuccessMessage("Pickup and drop-off locations swapped.");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (
      !pickupLocation.address.trim() ||
      !dropLocation.address.trim()
    ) {
      setError("Please enter both pickup and drop-off addresses.");
      return;
    }

    const pickupLat = Number(pickupLocation.latitude);
    const pickupLng = Number(pickupLocation.longitude);
    const dropLat = Number(dropLocation.latitude);
    const dropLng = Number(dropLocation.longitude);

    const coordinates = [
      pickupLat,
      pickupLng,
      dropLat,
      dropLng,
    ];

    if (
      [
        pickupLocation.latitude,
        pickupLocation.longitude,
        dropLocation.latitude,
        dropLocation.longitude,
      ].some((value) => value.trim() === "") ||
      coordinates.some((value) => !Number.isFinite(value))
    ) {
      setError("Please enter valid coordinates for both locations.");
      return;
    }

    if (
      Math.abs(pickupLat) > 90 ||
      Math.abs(dropLat) > 90 ||
      Math.abs(pickupLng) > 180 ||
      Math.abs(dropLng) > 180
    ) {
      setError("Please enter coordinates within valid geographic ranges.");
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        pickupLocation: {
          address: pickupLocation.address.trim(),
          latitude: pickupLat,
          longitude: pickupLng,
        },
        dropLocation: {
          address: dropLocation.address.trim(),
          latitude: dropLat,
          longitude: dropLng,
        },
      };

      const result = await orderService.createOrder(orderData);
      const orderId = result.data.order._id;

      navigate(`/orders/${orderId}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in mx-auto max-w-5xl space-y-7">
      {/* Heading */}
      <div>
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition hover:text-brand-300"
        >
          <ArrowLeft size={15} />
          Back to dashboard
        </button>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1.5">
              <Package size={13} className="text-brand-300" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-200">
                New delivery
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Create an Order
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">
              Add your pickup and delivery details to arrange your next
              SwiftDrop delivery.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={16} className="text-emerald-400" />
            Secure order creation
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="rounded-2xl border border-white/[0.06] bg-dark-800/60 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
            <MapPinned size={18} />
          </div>

          <div className="flex-1">
            <p className="text-xs font-bold text-white">
              Delivery route details
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Step 1 of 1 · Location information
            </p>
          </div>

          <span className="text-xs font-semibold text-brand-300">100%</span>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-dark-600">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-brand-600 to-violet-400" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Pickup */}
        <LocationCard
          title="Pickup Location"
          subtitle="Where should we collect your package?"
          type="pickup"
          location={pickupLocation}
          onChange={handleLocationChange}
          icon={MapPin}
        >
          <button
            type="button"
            onClick={fillPickupFromGeo}
            disabled={locationLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/10 disabled:opacity-50"
          >
            {locationLoading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Crosshair size={15} />
            )}

            {locationLoading
              ? "Getting location..."
              : "Use my current location"}
          </button>
        </LocationCard>

        {/* Swap */}
        <div className="relative z-10 flex items-center justify-center">
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/[0.06]" />

          <button
            type="button"
            onClick={swapLocations}
            aria-label="Swap pickup and drop locations"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-brand-500/30 bg-dark-900 text-brand-300 shadow-glow transition hover:rotate-180 hover:bg-brand-500/10"
          >
            <ArrowUpDown size={19} />
          </button>
        </div>

        {/* Drop */}
        <LocationCard
          title="Drop-off Location"
          subtitle="Where should we deliver your package?"
          type="drop"
          location={dropLocation}
          onChange={handleLocationChange}
          icon={Navigation}
        />

        {/* Route summary */}
        <section className="rounded-2xl border border-brand-500/15 bg-gradient-to-br from-brand-500/[0.08] to-dark-800/80 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <MapPinned size={18} className="text-brand-300" />
            <h3 className="text-sm font-bold text-white">Route summary</h3>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex flex-1 items-center gap-3 rounded-xl bg-dark-900/70 p-3">
              <div className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-emerald-400" />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  From
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-slate-200">
                  {pickupLocation.address || "Pickup not entered"}
                </p>
              </div>
            </div>

            <ArrowRight size={18} className="shrink-0 text-brand-400" />

            <div className="flex flex-1 items-center gap-3 rounded-xl bg-dark-900/70 p-3">
              <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-400" />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  To
                </p>
                <p className="mt-1 truncate text-xs font-semibold text-slate-200">
                  {dropLocation.address || "Drop-off not entered"}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-slate-500">
            Route distance and estimated delivery time will depend on the
            available routing service.
          </p>
        </section>

        {/* Feedback */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-300"
          >
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            {successMessage}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse justify-between gap-3 border-t border-white/[0.06] pt-5 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="rounded-xl border border-white/[0.08] bg-dark-800 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-dark-700 hover:text-white"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading || locationLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand-900/30 transition hover:-translate-y-0.5 hover:from-brand-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Creating Order...
              </>
            ) : (
              <>
                Create Delivery Order
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateOrder;

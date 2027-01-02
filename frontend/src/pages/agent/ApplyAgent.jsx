
import { useState } from "react";
import { Link } from "react-router-dom";
import { Truck, ArrowLeft, Send } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function ApplyAgent() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    vehicleType: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/agent-applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Application submission failed.");
      }

      setMessage(
        data.message ||
          "Your application has been submitted successfully."
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        city: "",
        vehicleType: "",
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500";

  return (
    <div className="min-h-screen bg-[#080D1A] px-5 py-12 text-white">
      <div className="mx-auto max-w-xl">

        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-6 sm:p-9">

          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
            <Truck size={24} />
          </div>

          <h1 className="text-2xl font-bold">
            Become a Delivery Agent
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Apply to join SwiftDrop. Our administration team
            will review your application and contact you by email.
          </p>

          {message && (
            <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Full name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter your full name"
                minLength={2}
                maxLength={50}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Phone number
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter phone number"
                minLength={7}
                maxLength={20}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                City
              </label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter your city"
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Vehicle type
              </label>
              <select
                name="vehicleType"
                value={form.vehicleType}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select vehicle type</option>
                <option value="bicycle">Bicycle</option>
                <option value="motorcycle">Motorcycle</option>
                <option value="scooter">Scooter</option>
                <option value="car">Car</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={16} />
              {loading ? "Submitting..." : "Submit Application"}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already an approved agent?{" "}
            <Link
              to="/login"
              className="font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Login here
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default ApplyAgent;

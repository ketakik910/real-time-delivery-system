import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Truck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Zap,
  MapPin,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setMessage("");
    setMessageType("");
    setLoading(true);

    try {
      const result = await login(formData);
      const user = result?.data?.user;

      const dashboardRoutes = {
        customer: "/dashboard",
        delivery_agent: "/agent/dashboard",
        admin: "/admin/dashboard",
      };

      const destination = dashboardRoutes[user?.role];

      if (!destination) {
        throw new Error("Unable to identify your account role.");
      }

      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Login error:", error);

      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please check your credentials."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080D1A] px-4 py-10 font-['DM_Sans'] text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-600/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-blue-500/10 blur-[110px]" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111827] shadow-[0_25px_80px_rgba(0,0,0,0.4)] lg:grid-cols-2">

        {/* Left panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-[#172554] p-12 lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur">
                <Truck size={24} />
              </div>
              <span className="text-2xl font-bold tracking-tight">
                SwiftDrop
              </span>
            </Link>

            <div className="mt-24">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100">
                <Zap size={13} />
                SMART DELIVERY MANAGEMENT
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight">
                Your deliveries.
                <br />
                <span className="text-indigo-200">
                  Always in motion.
                </span>
              </h1>

              <p className="mt-5 max-w-sm text-sm leading-7 text-indigo-100/75">
                Manage deliveries, monitor real-time updates, and stay
                connected throughout every step of the delivery journey.
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-5">
            {[
              {
                icon: MapPin,
                title: "Real-time tracking",
                description: "Stay updated on delivery progress.",
              },
              {
                icon: ShieldCheck,
                title: "Secure access",
                description: "Role-based access for every user.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.title} className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                    <Icon size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-xs text-indigo-100/70">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}

            <p className="border-t border-white/15 pt-6 text-xs text-indigo-100/60">
              © {new Date().getFullYear()} SwiftDrop. All rights reserved.
            </p>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">

            {/* Mobile brand */}
            <Link
              to="/"
              className="mb-10 inline-flex items-center gap-3 lg:hidden"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-lg shadow-indigo-500/20">
                <Truck size={23} />
              </div>
              <span className="text-2xl font-bold">SwiftDrop</span>
            </Link>

            <div className="mb-9">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-400">
                <LockKeyhole size={23} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white">
                Welcome back
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Sign in to access your SwiftDrop account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email address
                </label>

                <div className="group relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    disabled={loading}
                    className="h-13 w-full rounded-xl border border-white/[0.08] bg-[#0B1120] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Password
                </label>

                <div className="group relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 transition group-focus-within:text-indigo-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                    disabled={loading}
                    className="h-13 w-full rounded-xl border border-white/[0.08] bg-[#0B1120] py-3.5 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500/70 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    disabled={loading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-indigo-400 disabled:cursor-not-allowed"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-indigo-400 hover:shadow-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to your account
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Feedback */}
            {message && (
              <div
                role="alert"
                className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                  messageType === "success"
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                    : "border-red-500/20 bg-red-500/10 text-red-300"
                }`}
              >
                {messageType === "success" ? (
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                )}

                <span>{message}</span>
              </div>
            )}

            {/* Delivery agent application button */}
            <div className="mt-5">
              <button
                type="button"
                onClick={() => navigate("/apply-agent")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-5 py-3.5 text-sm font-semibold text-violet-300 transition hover:border-violet-400/50 hover:bg-violet-500/20 focus:outline-none focus:ring-4 focus:ring-violet-500/10"
              >
                <Truck size={18} />
                Become a Delivery Agent
                <ArrowRight size={16} />
              </button>
            </div>

            {/* Register link */}
            <div className="mt-8 border-t border-white/[0.07] pt-7 text-center">
              <p className="text-sm text-slate-400">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-indigo-400 transition hover:text-indigo-300"
                >
                  Create an account
                </Link>
              </p>
            </div>

            {/* Roles */}
            <div className="mt-7 flex items-center justify-center gap-5 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                Customer
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Agent
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Admin
              </span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

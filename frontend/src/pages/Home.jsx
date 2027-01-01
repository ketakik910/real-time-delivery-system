
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock3,
  MapPin,
  Navigation,
  Package,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";

function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: MapPin,
      title: "Live GPS Tracking",
      description:
        "Follow delivery progress with real-time location updates and clear order visibility.",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      icon: Zap,
      title: "Smart Assignment",
      description:
        "Manage delivery assignments and connect orders with available delivery agents.",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      icon: Bell,
      title: "Instant Notifications",
      description:
        "Keep customers and delivery agents informed about important order updates.",
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      icon: ShieldCheck,
      title: "Admin Command Center",
      description:
        "Monitor deliveries, review orders and manage operations from one workspace.",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  const roles = [
    {
      icon: ShoppingBag,
      title: "Customer",
      description:
        "Create orders, follow delivery progress and stay informed from checkout to arrival.",
      items: [
        "Create delivery orders",
        "Track orders in real time",
        "View delivery information",
      ],
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "hover:border-blue-500/30",
    },
    {
      icon: Truck,
      title: "Delivery Agent",
      description:
        "Manage assigned deliveries, share location and keep order statuses up to date.",
      items: [
        "View assigned deliveries",
        "Share live location",
        "Update delivery status",
      ],
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      border: "hover:border-violet-500/30",
    },
    {
      icon: ShieldCheck,
      title: "Administrator",
      description:
        "Oversee delivery operations with a centralised view of orders and agents.",
      items: [
        "Manage customer orders",
        "Assign delivery agents",
        "Monitor live deliveries",
      ],
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "hover:border-emerald-500/30",
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-[#080D1A] font-sans text-white">
      {/* Background atmosphere */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-48 h-[500px] w-[500px] rounded-full bg-indigo-600/[0.10] blur-[130px]" />
        <div className="absolute -right-48 top-[25%] h-[500px] w-[500px] rounded-full bg-blue-600/[0.07] blur-[140px]" />
        <div className="absolute bottom-0 left-[35%] h-[350px] w-[350px] rounded-full bg-violet-600/[0.06] blur-[120px]" />
      </div>

      {/* Navbar */}
      <header className="relative z-20 border-b border-white/[0.06] bg-[#080D1A]/80 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
              <Truck size={21} className="text-white" />
            </div>

            <span className="text-xl font-extrabold tracking-tight text-white">
              Swift<span className="text-indigo-400">Drop</span>
            </span>
          </button>

          <div className="hidden items-center gap-9 md:flex">
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              How it works
            </a>
            <a
              href="#features"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              Features
            </a>
            <a
              href="#roles"
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              Platform
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.05] hover:text-white sm:px-5 sm:text-sm"
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => navigate("/register")}
              className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 sm:px-5 sm:text-sm"
            >
              Get Started
              <ArrowUpRight
                size={15}
                className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>
          </div>
        </nav>
      </header>

      <main className="relative z-10">
        {/* Hero */}
        <section className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-12 lg:pb-32 lg:pt-28">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/[0.08] px-3.5 py-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-[11px] font-semibold tracking-wide text-indigo-300">
                SMART DELIVERY MANAGEMENT PLATFORM
              </span>
            </div>

            <h1 className="text-[42px] font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[64px]">
              Deliver smarter.
              <br />
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-blue-400 bg-clip-text text-transparent">
                Track everything.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
              Take control of every delivery with SwiftDrop. Manage orders,
              coordinate delivery agents and follow delivery progress through
              one connected platform.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-500"
              >
                Get Started
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </button>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.10] bg-white/[0.03] px-7 py-4 text-sm font-semibold text-slate-300 transition hover:border-indigo-500/30 hover:bg-indigo-500/[0.07] hover:text-white"
              >
                <Truck size={17} />
                Delivery Agent Login
              </button>
            </div>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-white/[0.07] pt-7">
              <div>
                <p className="text-2xl font-extrabold text-white">24/7</p>
                <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                  Platform access
                </p>
              </div>

              <div>
                <p className="text-2xl font-extrabold text-white">Live</p>
                <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                  Delivery tracking
                </p>
              </div>

              <div>
                <p className="text-2xl font-extrabold text-white">3</p>
                <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                  Connected roles
                </p>
              </div>
            </div>
          </div>

          {/* Delivery tracking illustration */}
          <div className="relative mx-auto w-full max-w-[580px]">
            <div className="absolute -inset-5 rounded-[40px] bg-indigo-500/[0.08] blur-3xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#111827] p-3 shadow-2xl shadow-black/30 sm:p-5">
              {/* Map header */}
              <div className="flex items-center justify-between px-2 pb-4">
                <div>
                  <p className="text-sm font-bold text-white">
                    Delivery overview
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Live delivery visualization
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[9px] font-bold text-emerald-400">
                    LIVE VIEW
                  </span>
                </div>
              </div>

              {/* Map */}
              <div className="relative h-[280px] overflow-hidden rounded-2xl border border-white/[0.06] bg-[#17243A] sm:h-[340px]">
                {/* Grid */}
                <div
                  className="absolute inset-0 opacity-[0.16]"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.3) 1px, transparent 1px)",
                    backgroundSize: "34px 34px",
                  }}
                />

                {/* Decorative roads */}
                <svg
                  viewBox="0 0 500 340"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full opacity-50"
                >
                  <path
                    d="M-20 70 L160 120 L260 65 L520 110"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="13"
                  />
                  <path
                    d="M30 360 L130 230 L250 180 L370 210 L520 145"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="12"
                  />
                  <path
                    d="M330 -20 L300 90 L360 160 L320 360"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="9"
                  />
                  <path
                    d="M-20 70 L160 120 L260 65 L520 110"
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="1"
                    strokeDasharray="5 8"
                  />
                  <path
                    d="M30 360 L130 230 L250 180 L370 210 L520 145"
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="1"
                    strokeDasharray="5 8"
                  />
                </svg>

                {/* Route */}
                <svg
                  viewBox="0 0 500 340"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                >
                  <path
                    d="M95 100 Q155 145 205 170 T390 255"
                    fill="none"
                    stroke="#818CF8"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="9 8"
                  />
                </svg>

                {/* Map labels */}
                <div className="absolute left-[9%] top-[22%] flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500 shadow-lg shadow-blue-500/20">
                    <ShoppingBag size={18} className="text-white" />
                  </div>
                  <span className="mt-2 rounded-md bg-[#0B1120]/90 px-2 py-1 text-[9px] font-semibold text-slate-300">
                    PICKUP
                  </span>
                </div>

                <div className="absolute left-[48%] top-[45%] flex flex-col items-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-indigo-300 bg-indigo-600 shadow-xl shadow-indigo-500/30">
                    <Truck size={19} className="text-white" />
                  </div>
                  <span className="mt-2 rounded-md bg-[#0B1120]/90 px-2 py-1 text-[9px] font-semibold text-indigo-300">
                    AGENT
                  </span>
                </div>

                <div className="absolute right-[10%] bottom-[14%] flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500 shadow-lg shadow-emerald-500/20">
                    <MapPin size={19} className="text-white" />
                  </div>
                  <span className="mt-2 rounded-md bg-[#0B1120]/90 px-2 py-1 text-[9px] font-semibold text-emerald-300">
                    DESTINATION
                  </span>
                </div>

                {/* Map controls */}
                <div className="absolute right-3 top-3 flex flex-col gap-2">
                  <div className="rounded-lg border border-white/[0.08] bg-[#0B1120]/90 p-2 text-slate-300">
                    <Navigation size={15} />
                  </div>
                  <div className="rounded-lg border border-white/[0.08] bg-[#0B1120]/90 p-2 text-slate-300">
                    <Radio size={15} />
                  </div>
                </div>

                <div className="absolute bottom-3 left-3 rounded-lg border border-white/[0.08] bg-[#0B1120]/90 px-3 py-2">
                  <p className="text-[9px] font-medium text-slate-500">
                    ROUTE STATUS
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-indigo-300">
                    Delivery in progress
                  </p>
                </div>
              </div>

              {/* Delivery card */}
              <div className="mt-4 rounded-2xl border border-white/[0.07] bg-[#1E293B] p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                      <Package size={19} />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-white">
                        Delivery tracking
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Order progress preview
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 text-[9px] font-bold text-emerald-400">
                    IN TRANSIT
                  </span>
                </div>

                <div className="mt-5 flex items-center">
                  <div className="flex flex-1 items-center gap-2">
                    <CheckCircle2 size={15} className="text-emerald-400" />
                    <div className="h-1 flex-1 rounded-full bg-emerald-500/60" />
                    <div className="h-2.5 w-2.5 rounded-full bg-indigo-400 ring-4 ring-indigo-400/10" />
                    <div className="h-1 flex-1 rounded-full bg-slate-600" />
                    <MapPin size={15} className="text-slate-500" />
                  </div>
                </div>

                <div className="mt-3 flex justify-between text-[9px] font-medium text-slate-500">
                  <span>Picked up</span>
                  <span className="text-indigo-300">In transit</span>
                  <span>Delivered</span>
                </div>
              </div>
            </div>

            {/* Floating detail card */}
            <div className="absolute -bottom-7 -left-2 rounded-2xl border border-white/[0.09] bg-[#111827] p-3 shadow-2xl sm:-left-8 sm:p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Clock3 size={17} />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400">
                    Delivery visibility
                  </p>
                  <p className="mt-1 text-xs font-bold text-white">
                    Every step connected
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -right-2 -top-5 rounded-xl border border-white/[0.08] bg-[#1E293B] px-3 py-2.5 shadow-xl sm:-right-5">
              <div className="flex items-center gap-2">
                <Radio size={15} className="text-indigo-400" />
                <span className="text-[10px] font-bold text-white">
                  Connected platform
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="border-y border-white/[0.06] bg-[#0B1120]/70"
        >
          <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400">
                One connected workflow
              </span>

              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Three roles. One seamless flow.
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-400">
                SwiftDrop connects customers, delivery agents and
                administrators in one coordinated delivery experience.
              </p>
            </div>

            <div
              id="roles"
              className="mt-14 grid gap-5 md:grid-cols-3"
            >
              {roles.map((role, index) => {
                const Icon = role.icon;

                return (
                  <div
                    key={role.title}
                    className={`group rounded-2xl border border-white/[0.07] bg-[#111827] p-6 transition duration-300 hover:-translate-y-1 ${role.border}`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${role.bg} ${role.color}`}
                      >
                        <Icon size={23} />
                      </div>

                      <span className="text-xs font-bold text-slate-600">
                        0{index + 1}
                      </span>
                    </div>

                    <h3 className="mt-6 text-lg font-bold text-white">
                      {role.title}
                    </h3>

                    <p className="mt-3 min-h-[65px] text-xs leading-6 text-slate-400">
                      {role.description}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-white/[0.06] pt-5">
                      {role.items.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-2.5"
                        >
                          <CheckCircle2
                            size={14}
                            className={role.color}
                          />
                          <span className="text-xs text-slate-300">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24"
        >
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400">
                Platform capabilities
              </span>

              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Built for modern logistics.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">
                Everything you need to coordinate delivery operations,
                communicate updates and maintain visibility.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/register")}
              className="group inline-flex w-fit items-center gap-2 text-xs font-bold text-indigo-400 transition hover:text-indigo-300"
            >
              Explore SwiftDrop
              <ArrowRight
                size={15}
                className="transition group-hover:translate-x-1"
              />
            </button>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-white/[0.06] bg-[#111827] p-6 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/25 hover:bg-[#151F31]"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.bg} ${feature.color}`}
                  >
                    <Icon size={22} />
                  </div>

                  <h3 className="mt-6 text-sm font-bold text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-xs leading-6 text-slate-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-8 lg:px-12 lg:pb-28">
          <div className="relative overflow-hidden rounded-[28px] border border-indigo-400/20 bg-gradient-to-br from-[#18234A] via-[#171C3D] to-[#111827] px-6 py-14 text-center sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-indigo-500/20 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-violet-500/15 blur-[90px]" />

            <div className="relative mx-auto max-w-2xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-300">
                <Truck size={23} />
              </div>

              <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Ready to simplify delivery?
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-300/70">
                Get started with SwiftDrop and bring your delivery
                operations into one organised workspace.
              </p>

              <button
                type="button"
                onClick={() => navigate("/register")}
                className="group mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-indigo-700 shadow-xl transition hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                Create your account
                <ArrowRight
                  size={17}
                  className="transition group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-[#080D1A]">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-5 px-5 py-8 sm:px-8 md:flex-row lg:px-12">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600">
              <Truck size={18} className="text-white" />
            </div>

            <span className="text-lg font-extrabold text-white">
              Swift<span className="text-indigo-400">Drop</span>
            </span>
          </div>

          <p className="text-center text-[11px] text-slate-500">
            © {new Date().getFullYear()} SwiftDrop. Real-time delivery management platform.
          </p>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-xs font-semibold text-slate-400 transition hover:text-indigo-400"
          >
            Sign in to your workspace
          </button>
        </div>
      </footer>
    </div>
  );
}

export default Home;

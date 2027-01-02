
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Truck, LockKeyhole, CheckCircle2 } from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function ActivateAgent() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Invalid invitation link. Token is missing.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/activate-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Account activation failed.");
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080D1A] px-5 py-12 text-white">

      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-7 sm:p-9">

        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
          <Truck size={24} />
        </div>

        {success ? (
          <div className="text-center">
            <CheckCircle2
              size={48}
              className="mx-auto text-emerald-400"
            />

            <h1 className="mt-5 text-2xl font-bold">
              Account Activated!
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Your SwiftDrop delivery agent account is now active.
              You can log in using your email and new password.
            </p>

            <button
              onClick={() => navigate("/login")}
              className="mt-7 w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500"
            >
              Go to Login
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold">
              Activate Your Account
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Create a password to activate your SwiftDrop
              delivery agent account.
            </p>

            {!token && (
              <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                Invitation token is missing. Please use the
                activation link from your invitation email.
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium">
                  New password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3 top-3.5 text-slate-500"
                  />

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    minLength={8}
                    maxLength={72}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#0B1120] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Confirm password
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  minLength={8}
                  maxLength={72}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#0B1120] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !token}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Activating..." : "Activate Account"}
              </button>

            </form>
          </>
        )}

        <p className="mt-7 text-center text-sm text-slate-500">
          <Link to="/" className="text-indigo-400 hover:text-indigo-300">
            Back to SwiftDrop
          </Link>
        </p>

      </div>
    </div>
  );
}

export default ActivateAgent;

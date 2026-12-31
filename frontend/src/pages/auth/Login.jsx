import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "../../css/Login.css"; 

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" | "error"
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
  event.preventDefault();

  setMessage("");
  setMessageType("");
  setLoading(true);

  try {
    const result = await login(formData);
    
    const user = result.data.user;
    
    setMessage("Login successful! Redirecting...");
    setMessageType("success");

    const dashboardRoutes = {
      customer: "/dashboard",
      delivery_agent: "/agent/dashboard",
      admin: "/admin/dashboard",
    };

    const destination = dashboardRoutes[user.role];

    if (!destination) {
      throw new Error("Invalid user role");
    }

    setTimeout(() => {
      navigate(destination, { replace: true });
    }, 800);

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
    <div className="login-page">
      {/* Animated background blobs */}
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>
      <div className="bg-blob blob-3"></div>

      <div className="login-card fade-in-up">
        {/* Header */}
        <div className="login-header">
          <Link to="/" className="brand-link">
            <span className="brand-icon bounce">🚚</span>
            <span className="brand-name">SwiftDrop</span>
          </Link>
          <h2>Welcome back</h2>
          <p className="login-subtitle">Log in to continue tracking your deliveries.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <span className="input-icon">✉️</span>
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
              />
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>
              <a href="#" className="forgot-link" onClick={(e) => e.preventDefault()}>
                Forgot password?
              </a>
            </div>
            <div className="input-wrapper">
              <span className="input-icon">🔒</span>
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
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword((s) => !s)}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span> Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        {/* Message */}
        {message && (
          <div className={`message-box ${messageType}`}>
            <span className="msg-icon">
              {messageType === "success" ? "✅" : messageType === "error" ? "⚠️" : "ℹ️"}
            </span>
            <span>{message}</span>
          </div>
        )}

        {/* Footer */}
        <div className="login-footer">
          <p>
            Don't have an account?{" "}
            <Link to="/register" className="link-accent">
              Create one
            </Link>
          </p>
        </div>

        {/* Role hint (nice UX touch for a multi-role app) */}
        <div className="role-hint">
          <span>👤 Customer</span>
          <span>🛵 Agent</span>
          <span>🗺️ Admin</span>
        </div>
      </div>
    </div>
  );
}

export default Login;
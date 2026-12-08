import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import '../css/Home.css';

function Home() {
  const navigate = useNavigate();

  // Animated counter state
  const [onTime, setOnTime] = useState(0);
  const [agents, setAgents] = useState(0);
  const [agentPos, setAgentPos] = useState(0); // 0 = at store, 100 = at customer

  // Count-up animation on mount
  useEffect(() => {
    let frame;
    const duration = 1400;
    const start = performance.now();

    const animate = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      setOnTime(+(99.2 * ease).toFixed(1));
      setAgents(Math.round(500 * ease));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Simulate a moving agent on the mock map
  useEffect(() => {
    const interval = setInterval(() => {
      setAgentPos((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 120);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="home-container">
      {/* ---------- NAVBAR ---------- */}
      <nav className="navbar fade-in-down">
        <div className="nav-brand">
          <span className="brand-icon bounce">🚚</span>
          <span className="brand-name">SwiftDrop</span>
        </div>
        <div className="nav-actions">
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>
            Login
          </button>
          <button className="btn btn-primary btn-pulse" onClick={() => navigate('/register')}>
            Get Started
          </button>
        </div>
      </nav>

      {/* ---------- HERO SECTION ---------- */}
      <section className="hero">
        <div className="hero-content fade-in-up">
          <h1>
            Real-Time Delivery, <span className="highlight typing">Reimagined.</span>
          </h1>
          <p className="hero-subtitle">
            From the moment an order is placed to the second it reaches the
            doorstep — track, assign, and deliver with complete visibility.
          </p>
          <div className="hero-cta">
            <button
              className="btn btn-primary btn-lg btn-hover-lift"
              onClick={() => navigate('/register')}
            >
              Place an Order
            </button>
            <button
              className="btn btn-outline btn-lg btn-hover-lift"
              onClick={() => navigate('/login')}
            >
              I'm a Delivery Agent
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <strong>{onTime}%</strong>
              <span>On-time delivery</span>
            </div>
            <div className="stat">
              <strong>{agents}+</strong>
              <span>Active agents</span>
            </div>
            <div className="stat">
              <strong className="live-badge">
                <span className="live-dot"></span>Live
              </strong>
              <span>GPS tracking</span>
            </div>
          </div>
        </div>

        {/* ---------- HERO VISUAL (Mock Map) ---------- */}
        <div className="hero-visual fade-in-right">
          <div className="mock-map">
            <div className="map-grid"></div>
            <svg className="map-route" viewBox="0 0 400 320" preserveAspectRatio="none">
              <path
                d="M 60 100 Q 150 150 200 175 T 340 240"
                fill="none"
                stroke="#2563eb"
                strokeWidth="3"
                strokeDasharray="600"
                strokeDashoffset="600"
                className="route-draw"
              />
            </svg>
            <div className="map-pin pin-store float-slow">🏪</div>
            <div
              className="map-pin pin-agent move-agent"
              style={{ left: `calc(15% + ${agentPos * 0.6}%)`, top: `calc(30% + ${agentPos * 0.4}%)` }}
            >
              🛵
            </div>
            <div className="map-pin pin-customer float-slow delay-1">🏠</div>
          </div>
          <div className="status-card slide-up-delayed">
            <div className="status-dot pulse-dot"></div>
            <div>
              <strong>Order #1042</strong>
              <p>Agent is 4 mins away</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section className="how-it-works">
        <h2>How it works</h2>
        <p className="section-subtitle">Three roles. One seamless flow.</p>

        <div className="flow-grid">
          <div className="flow-card customer hover-lift">
            <div className="flow-icon wiggle">🛒</div>
            <h3>Customer</h3>
            <p>Place orders and watch your delivery move in real time.</p>
            <ul>
              <li>Create order</li>
              <li>Track delivery</li>
              <li>View agent details</li>
            </ul>
          </div>

          <div className="flow-arrow pulse-arrow">→</div>

          <div className="flow-card agent hover-lift">
            <div className="flow-icon wiggle delay-1">🛵</div>
            <h3>Agent</h3>
            <p>Accept deliveries, navigate efficiently, and update status.</p>
            <ul>
              <li>Accept / decline jobs</li>
              <li>Optimized route</li>
              <li>Update delivery status</li>
            </ul>
          </div>

          <div className="flow-arrow pulse-arrow delay-1">→</div>

          <div className="flow-card admin hover-lift">
            <div className="flow-icon wiggle delay-2">🗺️</div>
            <h3>Admin</h3>
            <p>Monitor everything on a live command center map.</p>
            <ul>
              <li>Auto-assign agents</li>
              <li>Live order tracking</li>
              <li>Handle exceptions</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="features">
        <h2>Built for real-time logistics</h2>
        <div className="feature-grid">
          <div className="feature-item hover-lift">
            <span className="feature-emoji bob">📍</span>
            <h4>Live GPS Tracking</h4>
            <p>See every agent and every order update in real time.</p>
          </div>
          <div className="feature-item hover-lift">
            <span className="feature-emoji bob delay-1">⚡</span>
            <h4>Smart Assignment</h4>
            <p>Auto-match orders to the nearest available agent.</p>
          </div>
          <div className="feature-item hover-lift">
            <span className="feature-emoji bob delay-2">🔔</span>
            <h4>Instant Notifications</h4>
            <p>Order status changes pushed to all roles instantly.</p>
          </div>
          <div className="feature-item hover-lift">
            <span className="feature-emoji bob delay-3">🗺️</span>
            <h4>Admin Command Center</h4>
            <p>Full visibility and override control when it matters.</p>
          </div>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="nav-brand">
            <span className="brand-icon">🚚</span>
            <span className="brand-name">SwiftDrop</span>
          </div>
          <p>© {new Date().getFullYear()} SwiftDrop. Real-time delivery platform.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
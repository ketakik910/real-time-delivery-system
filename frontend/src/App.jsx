
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Unauthorized from "./pages/Unauthorized";
import Notifications from "./pages/Notifications";

import Dashboard from "./pages/customer/Dashboard";
import CreateOrder from "./pages/customer/CreateOrder";
import OrderDetails from "./pages/customer/OrderDetails";

import AgentDashboard from "./pages/agent/Dashboard";
import DeliveryDetails from "./pages/agent/DeliveryDetails";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrders from "./pages/admin/Orders";
import AdminOrderDetails from "./pages/admin/OrderDetails";
import AdminAgents from "./pages/admin/Agents";
import AgentDetails from "./pages/admin/AgentDetails";

import ProtectedRoute from "./components/common/ProtectedRoute";
import RoleRoute from "./components/common/RoleRoute";
import DashboardLayout from "./components/layout/DashboardLayout";

import ApplyAgent from "./pages/agent/ApplyAgent";
import ActivateAgent from "./pages/agent/ActivateAgent";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/apply-agent" element={<ApplyAgent />} />
        <Route path="/activate-agent" element={<ActivateAgent />} />


        {/* Protected dashboard pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* Shared pages for all authenticated roles */}
            <Route
              path="/notifications"
              element={<Notifications />}
            />

            {/* Customer */}
            <Route element={<RoleRoute allowedRoles={["customer"]} />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/orders/create" element={<CreateOrder />} />
              <Route path="/orders/:id" element={<OrderDetails />} />
            </Route>

            {/* Delivery agent */}
            <Route element={<RoleRoute allowedRoles={["delivery_agent"]} />}>
              <Route
                path="/agent/dashboard"
                element={<AgentDashboard />}
              />
              <Route
                path="/agent/orders/:id"
                element={<DeliveryDetails />}
              />
            </Route>

            {/* Admin */}
            <Route element={<RoleRoute allowedRoles={["admin"]} />}>
              <Route
                path="/admin/dashboard"
                element={<AdminDashboard />}
              />
              <Route
                path="/admin/orders"
                element={<AdminOrders />}
              />
              <Route
                path="/admin/orders/:id"
                element={<AdminOrderDetails />}
              />
              <Route
                path="/admin/agents"
                element={<AdminAgents />}
              />
              <Route path="/admin/agents/:id" element={<AgentDetails />} />

            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

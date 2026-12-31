import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/customer/Dashboard";
import Unauthorized from "./pages/Unauthorized";
import CreateOrder from "./pages/customer/CreateOrder";
import OrderDetails from "./pages/customer/OrderDetails";

import AgentDashboard from "./pages/agent/Dashboard";
import DeliveryDetails from "./pages/agent/DeliveryDetails";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminOrderDetails from "./pages/admin/OrderDetails";

import ProtectedRoute from "./components/common/ProtectedRoute";
import RoleRoute from "./components/common/RoleRoute";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allowedRoles={["customer"]} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/orders/create" element={<CreateOrder />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["delivery_agent"]} />}>
            <Route path="/agent/dashboard" element={<AgentDashboard />} />
             <Route
                path="/agent/orders/:id"
                element={<DeliveryDetails />}
              />
          </Route>

          <Route element={<RoleRoute allowedRoles={["admin"]} />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
            <Route
              path="/admin/orders/:id"
              element={<AdminOrderDetails />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

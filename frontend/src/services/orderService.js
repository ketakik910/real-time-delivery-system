import api from "./api";

const getCustomerOrders = async (params = {}) => {
  const response = await api.get("/orders", {
    params,
  });

  return response.data;
};

const getCustomerOrderById = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};

const createOrder = async (orderData) => {
  const response = await api.post("/orders", orderData);
  
  return response.data;
};

const getOrderStatusHistory = async (orderId) => {
  const response = await api.get(
    `/orders/${orderId}/status-history`
  );
  return response.data;
};

const getOrderLocationHistory = async (orderId) => {
  const response = await api.get(
    `/orders/${orderId}/location-history`
  );

  return response.data;
};

const getLatestOrderLocation = async (orderId) => {
  const response = await api.get(
    `/orders/${orderId}/latest-location`
  );

  return response.data;
};

const getAgentOrders = async (params = {}) => {
  const response = await api.get("/orders/agent", {
    params,
  });

  return response.data;
};

const getAgentOrderById = async (orderId) => {
  const response = await api.get(`/orders/agent/${orderId}`);
  return response.data;
};

const updateAgentOrderStatus = async (orderId, status) => {
  const response = await api.patch(
    `/orders/${orderId}/status`,
    { status }
  );

  return response.data;
};

const getAdminOrders = async (params = {}) => {
  const response = await api.get("/orders/admin", {
    params,
  });

  return response.data;
};

const getAdminOrderById = async (orderId) => {
  const response = await api.get(
    `/orders/admin/${orderId}`
  );

  return response.data;
};

const assignDeliveryAgent = async (
  orderId,
  deliveryAgentId
) => {
  const response = await api.patch(
    `/orders/${orderId}/agent`,
    {
      deliveryAgentId,
    }
  );

  return response.data;
};
const getLatestAgentLocation = async () => {
  const response = await api.get("/orders/agent/latest-location");
  return response.data;
};
const orderService = {
  getCustomerOrders,
  getCustomerOrderById,
  createOrder,
  getOrderStatusHistory,
  getOrderLocationHistory,
  getLatestOrderLocation,

  getAgentOrders,
  getAgentOrderById,
  updateAgentOrderStatus,
  
  getAdminOrders,
  getAdminOrderById,
  assignDeliveryAgent,
  getLatestAgentLocation,
};

export default orderService;
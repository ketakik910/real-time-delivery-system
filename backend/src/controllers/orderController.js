const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const orderService = require("../services/orderService");

const createOrder = asyncHandler(async (req, res) => {
  console.log("Request Body:", req.body); // Log the request body for debugging
  const { pickupLocation, dropLocation } = req.body;
  
  const order = await orderService.createOrder({
    customerId: req.user.id,
    pickupLocation,
    dropLocation,
  });

  return sendSuccess({
    res,
    statusCode: 201,
    message: "Order created successfully",
    data: {
      order,
    },
  });
});

const getCustomerOrders = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;

  const result = await orderService.getCustomerOrders({
    customerId: req.user.id,
    page,
    limit,
    status,
  });

  return sendSuccess({
    res,
    message: "Orders retrieved successfully",
    data: {
      orders: result.orders,
    },
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
});

const getCustomerOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getCustomerOrderById({
    orderId: req.params.id,
    customerId: req.user.id,
  });

  return sendSuccess({
    res,
    message: "Order retrieved successfully",
    data: {
      order,
    },
  });
});

const getAdminOrders = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;

  const result = await orderService.getAdminOrders({
    page,
    limit,
    status,
  });

  return sendSuccess({
    res,
    message: "Orders retrieved successfully",
    data: {
      orders: result.orders,
    },
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
});

const getAdminOrderByIdController = asyncHandler(
  async (req, res) => {
    const order = await orderService.getAdminOrderById({
      orderId: req.params.id,
    });

    return sendSuccess({
      res,
      message: "Order retrieved successfully",
      data: { order },
    });
  }
);

const assignDeliveryAgent = asyncHandler(async (req, res) => {
  const order = await orderService.assignDeliveryAgent({
    orderId: req.params.id,
    deliveryAgentId: req.body.deliveryAgentId,
  });

  return sendSuccess({
    res,
    message: "Delivery agent assigned successfully",
    data: {
      order,
    },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus({
    orderId: req.params.id,
    deliveryAgentId: req.user.id,
    status: req.body.status,
  });

  return sendSuccess({
    res,
    message: "Order status updated successfully",
    data: {
      order,
    },
  });
});

const getOrderStatusHistory = asyncHandler(async (req, res) => {
  const statusHistory = await orderService.getOrderStatusHistory({
    orderId: req.params.id,
    customerId: req.user.id,
  });

  return sendSuccess({
    res,
    message: "Order status history retrieved successfully",
    data: {
      statusHistory,
    },
  });
});

const getOrderLocationHistory = asyncHandler(async (req, res) => {
  const locations = await orderService.getOrderLocationHistory({
    orderId: req.params.id,
    customerId: req.user.id,
  });

  return sendSuccess({
    res,
    message: "Location history retrieved successfully",
    data: { locations },
  });
});

const getLatestOrderLocation = asyncHandler(async (req, res) => {
  const location = await orderService.getLatestOrderLocation({
    orderId: req.params.id,
    customerId: req.user.id,
  });

  return sendSuccess({
    res,
    message: "Latest location retrieved successfully",
    data: { location },
  });
});

const getAssignedOrders = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;

  const result = await orderService.getAgentOrders({
    deliveryAgentId: req.user.id,
    page,
    limit,
    status,
  });

  return sendSuccess({
    res,
    message: "Assigned orders retrieved successfully",
    data: result,
  });
});

const getAssignedOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getAgentOrderById({
    orderId: req.params.id,
    deliveryAgentId: req.user.id,
  });

  return sendSuccess({
    res,
    message: "Assigned order retrieved successfully",
    data: { order },
  });
});

const getLatestAgentLocation = asyncHandler(async (req, res) => {
  const location = await orderService.getLatestAgentLocation({
    deliveryAgentId: req.user.id,
  });

  return sendSuccess({
    res,
    message: "Latest agent location retrieved successfully",
    data: { location },
  });
});

module.exports = {
  createOrder,
  getCustomerOrders,
  getCustomerOrderById,
  getAdminOrders,
  getAdminOrderByIdController,
  assignDeliveryAgent,
  updateOrderStatus,
  getOrderStatusHistory,
  getOrderLocationHistory,
  getLatestOrderLocation,
  getAssignedOrders,
  getAssignedOrderById,
  getLatestAgentLocation,
};
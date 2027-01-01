
const crypto = require("crypto");

const Order = require("../models/Order");
const StatusLog = require("../models/StatusLog");
const AppError = require("../utils/appError");
const User = require("../models/User");
const Location = require("../models/Location");
const notificationService = require("./notificationService");

// Generate Order Number
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `ORD-${timestamp}-${randomPart}`;
};

// Create notification without interrupting order operations.
const safelyCreateNotification = async (notificationData) => {
  try {
    await notificationService.createNotification(notificationData);
  } catch (error) {
    console.error("Notification creation failed:", error.message);
  }
};

// Create Order: by customer
const createOrder = async ({
  customerId,
  pickupLocation,
  dropLocation,
}) => {
  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    customer: customerId,
    pickupLocation,
    dropLocation,
    deliveryAgent: null,
    status: "placed",
  });

  await StatusLog.create({
    order: order._id,
    changedBy: customerId,
    status: "placed",
  });

  await safelyCreateNotification({
    recipient: customerId,
    title: "Order created",
    message: `Your order ${order.orderNumber} has been created successfully.`,
    type: "order_created",
    relatedOrder: order._id,
  });

  return order;
};

// Get customer orders with pagination and optional status filter
const getCustomerOrders = async ({
  customerId,
  page,
  limit,
  status,
}) => {
  const skip = (page - 1) * limit;

  const filter = {
    customer: customerId,
  };

  if (status) {
    filter.status = status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

// Get order by ID for customer
const getCustomerOrderById = async ({ orderId, customerId }) => {
  const order = await Order.findOne({
    _id: orderId,
    customer: customerId,
  }).populate("deliveryAgent", "name email");

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  return order;
};

// Get admin orders with pagination and optional status filter
const getAdminOrders = async ({ page, limit, status }) => {
  const skip = (page - 1) * limit;

  const filter = {};

  if (status) {
    filter.status = status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("customer", "name email phone")
      .populate("deliveryAgent", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

// Get order by ID for admin
const getAdminOrderById = async ({ orderId }) => {
  const order = await Order.findById(orderId)
    .populate("customer", "name email")
    .populate("deliveryAgent", "name email");

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  return order;
};

// Admin assigns an active delivery agent to an order
const assignDeliveryAgent = async ({
  orderId,
  deliveryAgentId,
}) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (order.status !== "placed") {
    throw new AppError(
      "Only placed orders can be assigned",
      400,
      "INVALID_ORDER_STATUS"
    );
  }

  const agent = await User.findOne({
    _id: deliveryAgentId,
    role: "delivery_agent",
    isActive: true,
  });

  if (!agent) {
    throw new AppError(
      "Active delivery agent not found",
      404,
      "DELIVERY_AGENT_NOT_FOUND"
    );
  }

  order.deliveryAgent = agent._id;

  await order.save();

  await order.populate([
    {
      path: "customer",
      select: "name email",
    },
    {
      path: "deliveryAgent",
      select: "name email",
    },
  ]);

  // Notify both customer and assigned delivery agent.
  await Promise.all([
    safelyCreateNotification({
      recipient: agent._id,
      title: "New delivery assigned",
      message: `You have been assigned order ${order.orderNumber}.`,
      type: "order_assigned",
      relatedOrder: order._id,
    }),

    safelyCreateNotification({
      recipient: order.customer._id,
      title: "Delivery agent assigned",
      message: `A delivery agent has been assigned to your order ${order.orderNumber}.`,
      type: "order_assigned",
      relatedOrder: order._id,
    }),
  ]);

  return order;
};

// Allowed order status transitions
const allowedStatusTransitions = {
  placed: ["picked_up"],
  picked_up: ["in_transit"],
  in_transit: ["delivered"],
  delivered: [],
};

// Update delivery status by assigned delivery agent
const updateOrderStatus = async ({
  orderId,
  deliveryAgentId,
  status,
}) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (!order.deliveryAgent) {
    throw new AppError(
      "No delivery agent is assigned to this order",
      400,
      "DELIVERY_AGENT_NOT_ASSIGNED"
    );
  }

  if (order.deliveryAgent.toString() !== deliveryAgentId) {
    throw new AppError(
      "You are not assigned to this order",
      403,
      "ORDER_AGENT_MISMATCH"
    );
  }

  const allowedStatuses = allowedStatusTransitions[order.status];

  if (!allowedStatuses.includes(status)) {
    throw new AppError(
      `Invalid status transition from ${order.status} to ${status}`,
      400,
      "INVALID_STATUS_TRANSITION"
    );
  }

  order.status = status;

  if (status === "picked_up") {
    order.pickedUpAt = new Date();
  }

  if (status === "delivered") {
    order.deliveredAt = new Date();
  }

  await order.save();

  await StatusLog.create({
    order: order._id,
    changedBy: deliveryAgentId,
    status,
  });

  await order.populate([
    {
      path: "customer",
      select: "name email",
    },
    {
      path: "deliveryAgent",
      select: "name email",
    },
  ]);

  const isDelivered = status === "delivered";

  await safelyCreateNotification({
    recipient: order.customer._id,
    title: isDelivered
      ? "Delivery completed"
      : "Order status updated",
    message: isDelivered
      ? `Your order ${order.orderNumber} has been delivered successfully.`
      : `Your order ${order.orderNumber} is now ${status.replace("_", " ")}.`,
    type: isDelivered
      ? "delivery_completed"
      : "order_status",
    relatedOrder: order._id,
  });

  return order;
};

// Get order status history for customer
const getOrderStatusHistory = async ({
  orderId,
  customerId,
}) => {
  const order = await Order.findOne({
    _id: orderId,
    customer: customerId,
  });

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const statusHistory = await StatusLog.find({
    order: orderId,
  })
    .populate("changedBy", "name email role")
    .sort({ timestamp: 1 });

  return statusHistory;
};

// Get order location history for customer
const getOrderLocationHistory = async ({
  orderId,
  customerId,
}) => {
  const order = await Order.findOne({
    _id: orderId,
    customer: customerId,
  });

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const locations = await Location.find({
    order: orderId,
  })
    .select("latitude longitude timestamp")
    .sort({ timestamp: 1 });

  return locations;
};

// Get latest order location for customer
const getLatestOrderLocation = async ({
  orderId,
  customerId,
}) => {
  const order = await Order.findOne({
    _id: orderId,
    customer: customerId,
  });

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const location = await Location.findOne({
    order: orderId,
  })
    .select("latitude longitude timestamp")
    .sort({ timestamp: -1 });

  return location;
};

// Get all orders assigned to delivery agent
const getAgentOrders = async ({
  deliveryAgentId,
  page = 1,
  limit = 10,
  status,
}) => {
  const skip = (page - 1) * limit;

  const filter = {
    deliveryAgent: deliveryAgentId,
  };

  if (status) {
    filter.status = status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get order by ID for delivery agent
const getAgentOrderById = async ({
  orderId,
  deliveryAgentId,
}) => {
  const order = await Order.findOne({
    _id: orderId,
    deliveryAgent: deliveryAgentId,
  })
    .populate("customer", "name email")
    .populate("deliveryAgent", "name email");

  if (!order) {
    throw new AppError(
      "Order not found or not assigned to you",
      404,
      "ORDER_NOT_FOUND"
    );
  }

  return order;
};

// Get latest location for delivery agent
const getLatestAgentLocation = async ({ deliveryAgentId }) => {
  const activeOrders = await Order.find({
    deliveryAgent: deliveryAgentId,
    status: {
      $in: ["placed", "picked_up", "in_transit"],
    },
  }).select("_id");

  if (activeOrders.length === 0) {
    return null;
  }

  const orderIds = activeOrders.map((order) => order._id);

  const location = await Location.findOne({
    deliveryAgent: deliveryAgentId,
    order: { $in: orderIds },
  })
    .select("order latitude longitude timestamp")
    .sort({ timestamp: -1 });

  return location;
};

module.exports = {
  createOrder,
  getCustomerOrders,
  getCustomerOrderById,
  getAdminOrders,
  getAdminOrderById,
  assignDeliveryAgent,
  updateOrderStatus,
  getOrderStatusHistory,
  getOrderLocationHistory,
  getLatestOrderLocation,
  getAgentOrders,
  getAgentOrderById,
  getLatestAgentLocation,
};

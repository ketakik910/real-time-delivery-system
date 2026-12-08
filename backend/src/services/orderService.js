const crypto = require("crypto");

const Order = require("../models/Order");
const StatusLog = require("../models/StatusLog");
const AppError = require("../utils/appError");
const User = require("../models/User");
const Location = require("../models/Location");

//generate Order Number
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `ORD-${timestamp}-${randomPart}`;
};

//Create Order : by user
const createOrder = async ({ customerId, pickupLocation, dropLocation }) => {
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

  return order;
};

//get order for customer with pagination and optional status filter
const getCustomerOrders = async ({ customerId, page, limit, status }) => {
  const skip = (page - 1) * limit;

  const filter = {
    customer: customerId,
  };

  if (status) {
    filter.status = status;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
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

//get order by id for customer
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

//get order for admin with pagination and optional status filter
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

//get order by id for admin
const getAdminOrderById = async ({ orderId }) => {
  const order = await Order.findById(orderId)
    .populate("customer", "name email")
    .populate("deliveryAgent", "name email");

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  return order;
};

//admin assigns an active delivery agent to an existing order.
const assignDeliveryAgent = async ({ orderId, deliveryAgentId }) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  //to prevent accidental agent assignement in different state
  if (order.status !== "placed") {
    throw new AppError(
      "Only placed orders can be assigned",
      400,
      "INVALID_ORDER_STATUS",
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
      "DELIVERY_AGENT_NOT_FOUND",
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

  return order;
};

//Update Delivery Status
const allowedStatusTransitions = {
  placed: ["picked_up"],
  picked_up: ["in_transit"],
  in_transit: ["delivered"],
  delivered: [],
};

//update order status by delivery agent placed-> picked_up -> in_transit -> delivered
const updateOrderStatus = async ({ orderId, deliveryAgentId, status }) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (!order.deliveryAgent) {
    throw new AppError(
      "No delivery agent is assigned to this order",
      400,
      "DELIVERY_AGENT_NOT_ASSIGNED",
    );
  }

  if (order.deliveryAgent.toString() !== deliveryAgentId) {
    throw new AppError(
      "You are not assigned to this order",
      403,
      "ORDER_AGENT_MISMATCH",
    );
  }

  const allowedStatuses = allowedStatusTransitions[order.status];

  if (!allowedStatuses.includes(status)) {
    throw new AppError(
      `Invalid status transition from ${order.status} to ${status}`,
      400,
      "INVALID_STATUS_TRANSITION",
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

  return order;
};

//get order status history for a specific order by customer
const getOrderStatusHistory = async ({ orderId, customerId }) => {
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

//get order location history for a specific order by customer
const getOrderLocationHistory = async ({ orderId, customerId }) => {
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

//get latest order location for a specific order by customer
const getLatestOrderLocation = async ({ orderId, customerId }) => {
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
    .sort({ timestamp: -1 }); //newest location first.

  return location;
};

//get all orders aigned to agent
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

//get order by id for agent
const getAgentOrderById = async ({ orderId, deliveryAgentId }) => {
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
      "ORDER_NOT_FOUND",
    );
  }

  return order;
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
};

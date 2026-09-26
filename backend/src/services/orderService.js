const crypto = require("crypto");

const Order = require("../models/Order");
const StatusLog = require("../models/StatusLog");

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

module.exports = {
  createOrder,
  getCustomerOrders,
};
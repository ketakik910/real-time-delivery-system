const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const orderService = require("../services/orderService");

const createOrder = asyncHandler(async (req, res) => {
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

module.exports = {
  createOrder,
  getCustomerOrders,
};
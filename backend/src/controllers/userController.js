
const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const getUsers = asyncHandler(async (req, res) => {
  const result = await userService.getUsers(req.query);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Users fetched successfully",
    data: { users: result.users },
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "User fetched successfully",
    data: { user },
  });
});

const getDeliveryAgents = asyncHandler(async (req, res) => {
  const result = await userService.getDeliveryAgents(req.query);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Delivery agents fetched successfully",
    data: { agents: result.agents },
    meta: result.meta,
  });
});

const getAgentDetails = asyncHandler(async (req, res) => {
  const result = await userService.getAgentDetails(req.params.id);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Agent details fetched successfully",
    data: result,
  });
});

const getAgentOrders = asyncHandler(async (req, res) => {
  const result = await userService.getAgentOrders(
    req.params.id,
    req.query
  );

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Agent delivery history fetched successfully",
    data: { orders: result.orders },
    meta: result.meta,
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.updateUserStatus({
    userId: req.params.id,
    isActive: req.body.isActive,
    adminId: req.user.id,
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: "User status updated successfully",
    data: { user },
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser({
    userId: req.params.id,
    updates: req.body,
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: "User updated successfully",
    data: { user },
  });
});

module.exports = {
  getUsers,
  getUserById,
  getDeliveryAgents,
  getAgentDetails,
  getAgentOrders,
  updateUserStatus,
  updateUser,
};

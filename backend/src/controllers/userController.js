const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, role, isActive } = req.query;

  const result = await userService.getUsers({
    page,
    limit,
    role,
    isActive,
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Users fetched successfully",
    data: {
      users: result.users,
    },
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
    data: {
      user,
    },
  });
});

const getDeliveryAgents = asyncHandler(async (req, res) => {
  const agents = await userService.getDeliveryAgents();

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Delivery agents fetched successfully",
    data: {
      agents,
    },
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
    data: {
      user,
    },
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser({
    userId: req.params.id,
    updates: req.body,
    adminId: req.user.id,
  });

  return sendSuccess({
    res,
    statusCode: 200,
    message: "User updated successfully",
    data: {
      user,
    },
  });
});

module.exports = {
  getUsers,
  getUserById,
  getDeliveryAgents,
  updateUserStatus,
  updateUser
};

const mongoose = require("mongoose");
const User = require("../models/User");
const Order = require("../models/Order");
const AppError = require("../utils/appError");

// Get users with pagination and filtering
const getUsers = async ({ page, limit, role, isActive, search }) => {
  const skip = (page - 1) * limit;
  const filter = {};

  if (role) filter.role = role;
  if (typeof isActive === "boolean") filter.isActive = isActive;

  if (search?.trim()) {
    const searchRegex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password -activationTokenHash -activationExpires")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    users,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

// Get user by ID
const getUserById = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400, "INVALID_USER_ID");
  }

  const user = await User.findById(userId)
    .select("-password -activationTokenHash -activationExpires");

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  return user;
};

// Get delivery agents with backend search and pagination
const getDeliveryAgents = async ({
  page = 1,
  limit = 10,
  isActive,
  search,
}) => {
  const skip = (page - 1) * limit;

  const filter = { role: "delivery_agent" };

  if (typeof isActive === "boolean") {
    filter.isActive = isActive;
  }

  if (search?.trim()) {
    const searchRegex = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
    ];
  }

  const [agents, total] = await Promise.all([
    User.find(filter)
      .select("-password -activationTokenHash -activationExpires")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    agents,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get agent profile and performance statistics
const getAgentDetails = async (agentId) => {
  if (!mongoose.Types.ObjectId.isValid(agentId)) {
    throw new AppError("Invalid agent ID", 400, "INVALID_AGENT_ID");
  }

  const agent = await User.findOne({
    _id: agentId,
    role: "delivery_agent",
  }).select("-password -activationTokenHash -activationExpires");

  if (!agent) {
    throw new AppError(
      "Delivery agent not found",
      404,
      "AGENT_NOT_FOUND"
    );
  }

  const [totalAssigned, delivered, inProgress, pending, durationResult] =
    await Promise.all([
      Order.countDocuments({ deliveryAgent: agentId }),

      Order.countDocuments({
        deliveryAgent: agentId,
        status: "delivered",
      }),

      Order.countDocuments({
        deliveryAgent: agentId,
        status: { $in: ["picked_up", "in_transit"] },
      }),

      Order.countDocuments({
        deliveryAgent: agentId,
        status: "placed",
      }),

      Order.aggregate([
        {
          $match: {
            deliveryAgent: new mongoose.Types.ObjectId(agentId),
            status: "delivered",
            pickedUpAt: { $ne: null },
            deliveredAt: { $ne: null },
          },
        },
        {
          $project: {
            duration: {
              $subtract: ["$deliveredAt", "$pickedUpAt"],
            },
          },
        },
        {
          $match: {
            duration: { $gte: 0 },
          },
        },
        {
          $group: {
            _id: null,
            averageDuration: { $avg: "$duration" },
          },
        },
      ]),
    ]);

  const completionRate =
    totalAssigned > 0
      ? Number(((delivered / totalAssigned) * 100).toFixed(2))
      : 0;

  const averageDeliveryTime =
    durationResult.length > 0
      ? Math.round(durationResult[0].averageDuration / 60000)
      : null;

  return {
    agent,
    stats: {
      totalAssigned,
      delivered,
      inProgress,
      pending,
      completionRate,
      averageDeliveryTime,
    },
  };
};

// Get paginated delivery history for an agent
const getAgentOrders = async (
  agentId,
  { page = 1, limit = 10, status }
) => {
  if (!mongoose.Types.ObjectId.isValid(agentId)) {
    throw new AppError("Invalid agent ID", 400, "INVALID_AGENT_ID");
  }

  const agentExists = await User.exists({
    _id: agentId,
    role: "delivery_agent",
  });

  if (!agentExists) {
    throw new AppError(
      "Delivery agent not found",
      404,
      "AGENT_NOT_FOUND"
    );
  }

  const filter = { deliveryAgent: agentId };

  if (status) filter.status = status;

  const skip = (page - 1) * limit;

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
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Activate/deactivate delivery agent
const updateUserStatus = async ({ userId, isActive, adminId }) => {
  if (userId === adminId) {
    throw new AppError(
      "You cannot change your own account status",
      400,
      "SELF_STATUS_CHANGE_NOT_ALLOWED"
    );
  }

  const user = await User.findById(userId)
    .select("-password -activationTokenHash -activationExpires");

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.role !== "delivery_agent") {
    throw new AppError(
      "Only delivery-agent accounts can be managed here",
      403,
      "INVALID_USER_ROLE"
    );
  }

  user.isActive = isActive;
  await user.save();

  return user;
};

// Update basic user details only
const updateUser = async ({ userId, updates }) => {
  const user = await User.findById(userId)
    .select("-password -activationTokenHash -activationExpires");

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (updates.name !== undefined) user.name = updates.name;
  if (updates.phone !== undefined) user.phone = updates.phone;

  await user.save();
  return user;
};

module.exports = {
  getUsers,
  getUserById,
  getDeliveryAgents,
  getAgentDetails,
  getAgentOrders,
  updateUserStatus,
  updateUser,
};

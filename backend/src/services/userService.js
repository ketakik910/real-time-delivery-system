const User = require("../models/User");
const AppError = require("../utils/appError");

//get users with pagination and filtering
const getUsers = async ({ page, limit, role, isActive }) => {
  const skip = (page - 1) * limit;

  const filter = {};

  if (role) {
    filter.role = role;
  }

  if (typeof isActive === "boolean") {
    filter.isActive = isActive;
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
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

//get user by id
const getUserById = async (userId) => {
  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  return user;
};

//get delivery agents
const getDeliveryAgents = async () => {
  const agents = await User.find({
    role: "delivery_agent",
  })
    .select("-password")
    .sort({ createdAt: -1 });

  return agents;
};

//deactive/activate user instead of deleting user
const updateUserStatus = async ({ userId, isActive, adminId }) => {
  // Prevent an admin from deactivating their own account
  if (userId === adminId) {
    throw new AppError(
      "You cannot change your own account status",
      400,
      "SELF_STATUS_CHANGE_NOT_ALLOWED"
    );
  }

  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  user.isActive = isActive;

  await user.save();

  return user;
};

const updateUser = async ({ userId, updates, adminId }) => {
  if (userId === adminId && updates.role) {
    throw new AppError(
      "You cannot change your own role",
      400,
      "SELF_ROLE_CHANGE_NOT_ALLOWED"
    );
  }

  const user = await User.findById(userId).select("-password");

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (updates.name !== undefined) {
    user.name = updates.name;
  }

  if (updates.phone !== undefined) {
    user.phone = updates.phone;
  }

  if (updates.role !== undefined) {
    user.role = updates.role;
  }

  await user.save();

  return user;
};

module.exports = {
  getUsers,
  getUserById,
  getDeliveryAgents,
  updateUserStatus,
  updateUser
};
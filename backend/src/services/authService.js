
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const User = require("../models/User");
const AppError = require("../utils/appError");
const generateToken = require("../utils/generateToken");

// Customer registration
const registerUser = async ({ name, email, password, phone }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw new AppError(
      "Email already registered",
      409,
      "EMAIL_ALREADY_EXISTS"
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    phone,
    role: "customer",
  });

  return user;
};

// Login
const loginUser = async ({ email, password }) => {
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user) {
    throw new AppError(
      "Invalid email or password",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "Account is inactive",
      403,
      "ACCOUNT_INACTIVE"
    );
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError(
      "Invalid email or password",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const token = generateToken(user);

  return { user, token };
};

// Get current user
const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  if (!user.isActive) {
    throw new AppError(
      "Account is inactive",
      403,
      "ACCOUNT_INACTIVE"
    );
  }

  return user;
};

// Activate delivery-agent account
const activateAgent = async ({ token, password }) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const user = await User.findOne({
    activationTokenHash: tokenHash,
    activationExpires: { $gt: new Date() },
    role: "delivery_agent",
    isActive: false,
  }).select("+activationTokenHash +activationExpires");

  if (!user) {
    throw new AppError(
      "Activation link is invalid or expired",
      400,
      "INVALID_ACTIVATION_TOKEN"
    );
  }

  user.password = await bcrypt.hash(password, 12);
  user.isActive = true;

  user.activationTokenHash = undefined;
  user.activationExpires = undefined;

  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  activateAgent,
};

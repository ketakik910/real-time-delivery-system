const authService = require("../services/authService");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);

  return sendSuccess({
    res,
    statusCode: 201,
    message: "User registered successfully",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.loginUser(req.body);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Login successful",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
      token,
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);

  res.status(200).json({
    success: true,
    message: "User profile fetched successfully",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    },
  });
});


const activateAgent = asyncHandler(async (req, res) => {
  const user = await authService.activateAgent(req.body);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Delivery agent account activated successfully",
    data: { user },
  });
});

module.exports = {
  register,
  login,
  getMe,
  activateAgent,
};
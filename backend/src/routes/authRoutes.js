
const express = require("express");

const router = express.Router();

const authController = require("../controllers/authController");

const authenticate = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  registerSchema,
  loginSchema,
} = require("../validators/authValidator");

const {
  activateAgentSchema,
} = require("../validators/agentApplicationValidator");

router.post(
  "/register",
  validate(registerSchema),
  authController.register
);

router.post(
  "/login",
  validate(loginSchema),
  authController.login
);

router.get(
  "/me",
  authenticate,
  authController.getMe
);

// Agent activation
router.post(
  "/activate-agent",
  validate(activateAgentSchema),
  authController.activateAgent
);

module.exports = router;

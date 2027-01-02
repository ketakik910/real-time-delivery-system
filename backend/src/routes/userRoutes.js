
const express = require("express");

const {
  getUsers,
  getUserById,
  getDeliveryAgents,
  getAgentDetails,
  getAgentOrders,
  updateUserStatus,
  updateUser,
} = require("../controllers/userController");

const validate = require("../middleware/validateMiddleware");

const {
  getUsersSchema,
  getDeliveryAgentsSchema,
  getAgentOrdersSchema,
  updateUserStatusSchema,
  updateUserSchema,
} = require("../validators/userValidator");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/",
  authenticate,
  authorize("admin"),
  validate(getUsersSchema, "query"),
  getUsers
);

router.get(
  "/agents",
  authenticate,
  authorize("admin"),
  validate(getDeliveryAgentsSchema, "query"),
  getDeliveryAgents
);

router.get(
  "/agents/:id/orders",
  authenticate,
  authorize("admin"),
  validate(getAgentOrdersSchema, "query"),
  getAgentOrders
);

router.get(
  "/agents/:id",
  authenticate,
  authorize("admin"),
  getAgentDetails
);

router.patch(
  "/:id/status",
  authenticate,
  authorize("admin"),
  validate(updateUserStatusSchema),
  updateUserStatus
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(updateUserSchema),
  updateUser
);

router.get(
  "/:id",
  authenticate,
  authorize("admin"),
  getUserById
);

module.exports = router;

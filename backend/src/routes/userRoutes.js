const express = require("express");

const {
  getUsers,
  getUserById,
  getDeliveryAgents,
  updateUserStatus,
  updateUser,
} = require("../controllers/userController");

const validate = require("../middleware/validateMiddleware");
const { getUsersSchema,updateUserStatusSchema,updateUserSchema } = require("../validators/userValidator");
const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/",
  validate(getUsersSchema, "query"),
  authenticate,
  authorize("admin"),
  getUsers
);

router.get(
  "/agents",
  authenticate,
  authorize("admin"),
  getDeliveryAgents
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
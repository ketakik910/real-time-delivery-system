const express = require("express");

const {
    createOrder,
    getCustomerOrders,
    getCustomerOrderById,
    getAdminOrders,
    assignDeliveryAgent,
    updateOrderStatus,
    getOrderStatusHistory,
 } = require("../controllers/orderController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
    createOrderSchema,
    getCustomerOrdersSchema,
    getAdminOrdersSchema,
    assignDeliveryAgentSchema,
    updateOrderStatusSchema,
} = require("../validators/orderValidator");

const router = express.Router();

router.get(
  "/",
  authenticate,
  authorize("customer"),
  validate(getCustomerOrdersSchema, "query"),
  getCustomerOrders
);

router.post(
  "/",
  authenticate,
  authorize("customer"),
  validate(createOrderSchema),
  createOrder
);

router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  validate(getAdminOrdersSchema, "query"),
  getAdminOrders
);

router.patch(
  "/:id/agent",
  authenticate,
  authorize("admin"),
  validate(assignDeliveryAgentSchema),
  assignDeliveryAgent
);

router.patch(
  "/:id/status",
  authenticate,
  authorize("delivery_agent"),
  validate(updateOrderStatusSchema),
  updateOrderStatus
);

router.get(
  "/:id/status-history",
  authenticate,
  authorize("customer"),
  getOrderStatusHistory
);

router.get(
  "/:id",
  authenticate,
  authorize("customer"),
  getCustomerOrderById
);

module.exports = router;
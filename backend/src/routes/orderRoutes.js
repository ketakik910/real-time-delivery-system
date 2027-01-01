const express = require("express");

const {
    createOrder,
    getCustomerOrders,
    getCustomerOrderById,
    getAdminOrders,
    assignDeliveryAgent,
    updateOrderStatus,
    getOrderStatusHistory,
    getOrderLocationHistory,
    getLatestOrderLocation,
    getAssignedOrders,
    getAssignedOrderById,
    getAdminOrderByIdController,
    getLatestAgentLocation,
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
    getAgentOrdersSchema,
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
  "/:id/location-history",
  authenticate,
  authorize("customer"),
  getOrderLocationHistory
);

router.get(
  "/:id/latest-location",
  authenticate,
  authorize("customer"),
  getLatestOrderLocation
);

router.get(
  "/agent",
  authenticate,
  authorize("delivery_agent"),
  validate(getAgentOrdersSchema, "query"),
  getAssignedOrders
);
router.get(
  "/agent/latest-location",
  authenticate,
  authorize("delivery_agent"),
  getLatestAgentLocation
);
router.get(
  "/agent/:id",
  authenticate,
  authorize("delivery_agent"),
  getAssignedOrderById
);

router.get(
  "/admin/:id",
  authenticate,
  authorize("admin"),
  getAdminOrderByIdController
);

router.get(
  "/:id",
  authenticate,
  authorize("customer"),
  getCustomerOrderById
);

module.exports = router;
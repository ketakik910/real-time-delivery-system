const express = require("express");

const {
    createOrder,
    getCustomerOrders,
 } = require("../controllers/orderController");

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
    createOrderSchema,
    getCustomerOrdersSchema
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

module.exports = router;
const Joi = require("joi");

const locationSchema = Joi.object({
  address: Joi.string().trim().min(3).max(255).required(),
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
});

const createOrderSchema = Joi.object({
  pickupLocation: locationSchema.required(),
  dropLocation: locationSchema.required(),
});

const getCustomerOrdersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string()
    .valid("placed", "picked_up", "in_transit", "delivered")
    .optional(),
});

const getAdminOrdersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string()
    .valid("placed", "picked_up", "in_transit", "delivered")
    .optional(),
});

const assignDeliveryAgentSchema = Joi.object({
  deliveryAgentId: Joi.string().hex().length(24).required(),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid("picked_up", "in_transit", "delivered")
    .required(),
});

const getAgentOrdersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string()
    .valid("placed", "picked_up", "in_transit", "delivered")
    .optional(),
});

module.exports = {
  createOrderSchema,
  getCustomerOrdersSchema,
  getAdminOrdersSchema,
  assignDeliveryAgentSchema,
  getAgentOrdersSchema,
  updateOrderStatusSchema,
};
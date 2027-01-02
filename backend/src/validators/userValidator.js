
const Joi = require("joi");

const getUsersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string()
    .valid("customer", "delivery_agent", "admin")
    .optional(),
  isActive: Joi.boolean().optional(),
  search: Joi.string().trim().max(100).allow("").optional(),
});

const getDeliveryAgentsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  isActive: Joi.boolean().optional(),
  search: Joi.string().trim().max(100).allow("").optional(),
});

const getAgentOrdersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string()
    .valid("placed", "picked_up", "in_transit", "delivered")
    .optional(),
});

const updateUserStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});

const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).optional(),
  phone: Joi.string().trim().max(20).optional(),
}).min(1);

module.exports = {
  getUsersSchema,
  getDeliveryAgentsSchema,
  getAgentOrdersSchema,
  updateUserStatusSchema,
  updateUserSchema,
};

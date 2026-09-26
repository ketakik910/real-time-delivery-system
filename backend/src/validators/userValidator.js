const Joi = require("joi");

const getUsersSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10),

  role: Joi.string()
    .valid("customer", "delivery_agent", "admin")
    .optional(),

  isActive: Joi.boolean()
    .optional(),
});

const updateUserStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});

const updateUserSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(50)
    .optional(),

  phone: Joi.string()
    .trim()
    .max(20)
    .optional(),

  role: Joi.string()
    .valid("customer", "delivery_agent", "admin")
    .optional(),
}).min(1); //min(1): so it shouldn't accept {}

module.exports = {
  getUsersSchema,
  updateUserStatusSchema,
  updateUserSchema
};
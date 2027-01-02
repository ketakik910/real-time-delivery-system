
const Joi = require("joi");

const createApplicationSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required(),

  email: Joi.string().trim().email().lowercase().required(),

  phone: Joi.string().trim().min(7).max(20).required(),

  city: Joi.string().trim().min(2).max(100).required(),

  vehicleType: Joi.string()
    .valid("bicycle", "motorcycle", "scooter", "car")
    .required(),
});

const rejectApplicationSchema = Joi.object({
  rejectionReason: Joi.string()
    .trim()
    .min(5)
    .max(500)
    .required(),
});

const listApplicationsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  status: Joi.string()
    .valid("pending", "processing", "approved", "rejected")
    .optional(),
});

const activateAgentSchema = Joi.object({
  token: Joi.string().length(64).hex().required(),

  password: Joi.string().min(8).max(72).required(),
});

module.exports = {
  createApplicationSchema,
  rejectApplicationSchema,
  listApplicationsSchema,
  activateAgentSchema,
};

const Joi = require("joi");

const locationUpdateSchema = Joi.object({
  orderId: Joi.string().hex().length(24).required(),
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
});

module.exports = {
  locationUpdateSchema,
};
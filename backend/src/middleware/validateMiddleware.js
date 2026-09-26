const { sendError } = require("../utils/apiResponse");

const validate = (schema, property = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = {};

      error.details.forEach((item) => {
        const field = item.path.join(".");

        if (!details[field]) {
          details[field] = item.message.replace(/"/g, "");
        }
      });

      return sendError({
        res,
        statusCode: 400,
        message: "Validation failed",
        code: "VALIDATION_ERROR",
        details,
      });
    }

    req[property] = value;

    next();
  };
};

module.exports = validate;
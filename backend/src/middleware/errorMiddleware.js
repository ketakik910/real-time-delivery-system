const mongoose = require("mongoose");
const { sendError } = require("../utils/apiResponse");

const errorMiddleware = (err, req, res, next) => {
  console.error(err);

  // Mongoose validation error
  if (err instanceof mongoose.Error.ValidationError) {
    const details = {};

    Object.keys(err.errors).forEach((field) => {
      details[field] = err.errors[field].message;
    });

    return sendError({
      res,
      statusCode: 400,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      details,
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";

    return sendError({
      res,
      statusCode: 409,
      message: `${field} already exists`,
      code: "DUPLICATE_RESOURCE",
      details: {
        field,
      },
    });
  }

  // Our operational application errors
  if (err.isOperational) {
    return sendError({
      res,
      statusCode: err.statusCode,
      message: err.message,
      code: err.code,
      details: err.details,
    });
  }
  //for cast errors, which occur when an invalid ID is provided in a request, such as when trying to fetch a user by an ID that doesn't conform to the expected format. This helps in providing a clear and specific error message to the client, indicating that the resource ID is invalid.
  if (err instanceof mongoose.Error.CastError) {
    return sendError({
      res,
      statusCode: 400,
      message: "Invalid resource ID",
      code: "INVALID_ID",
      details: {
        field: err.path,
        value: err.value,
      },
    });
  }
  // Unknown/unexpected errors
  return sendError({
    res,
    statusCode: 500,
    message: "Internal server error",
    code: "INTERNAL_SERVER_ERROR",
  });
};

module.exports = errorMiddleware;
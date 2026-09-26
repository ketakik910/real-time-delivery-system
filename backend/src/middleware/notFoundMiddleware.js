const { sendError } = require("../utils/apiResponse");

const notFoundMiddleware = (req, res) => {
  return sendError({
    res,
    statusCode: 404,
    message: "Route not found",
    code: "ROUTE_NOT_FOUND",
    details: {
      method: req.method,
      path: req.originalUrl,
    },
  });
};

module.exports = notFoundMiddleware;
const sendSuccess = ({
  res,
  statusCode = 200,
  message = "Success",
  data = null,
  meta = null, //for pagination and etc
}) => {
  const response = {
    success: true,
    message,
    data,
  };

  if (meta) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

const sendError = ({
  res,
  statusCode = 500,
  message = "Internal server error",
  code = "INTERNAL_SERVER_ERROR",
  details = null,
}) => {
  const response = {
    success: false,
    message,
    error: {
      code,
    },
  };

  if (details) {
    response.error.details = details;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  sendSuccess,
  sendError,
};
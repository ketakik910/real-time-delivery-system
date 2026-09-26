const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/env");
const AppError = require("../utils/appError");

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
    
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(
      new AppError(
        "Authentication required",
        401,
        "UNAUTHORIZED"
      )
    );
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return next(
      new AppError(
        "Authentication required",
        401,
        "UNAUTHORIZED"
      )
    );
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: "delivery-tracking-api",
    });

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return next(
      new AppError(
        "Invalid or expired token",
        401,
        "INVALID_TOKEN"
      )
    );
  }
};

module.exports = authenticate;
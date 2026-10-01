const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/env");

//middleware for socket authentication
const socketAuth = (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: "delivery-tracking-api",
    });

    socket.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return next(new Error("Invalid or expired token"));
  }
};

module.exports = socketAuth;
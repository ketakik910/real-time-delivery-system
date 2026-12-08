const Location = require("../models/Location");
const Order = require("../models/Order");
const { locationUpdateSchema } = require("../validators/locationValidator");

const handleLocationUpdate = async (io, socket, data) => {
  try {
    const { error, value } = locationUpdateSchema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      socket.emit("location:error", {
        message: "Invalid location data",
        details: error.details.map((item) => item.message),
      });
      return;
    }

    const { orderId, latitude, longitude } = value;

    if (socket.user.role !== "delivery_agent") {
      socket.emit("location:error", {
        message: "Only delivery agents can send location updates",
      });
      return;
    }

    const order = await Order.findById(orderId);

    if (!order) {
      socket.emit("location:error", {
        message: "Order not found",
      });
      return;
    }

    if (!order.deliveryAgent) {
      socket.emit("location:error", {
        message: "No delivery agent is assigned to this order",
      });
      return;
    }

    if (order.deliveryAgent.toString() !== socket.user.id) {
      socket.emit("location:error", {
        message: "You are not assigned to this order",
      });
      return;
    }

    if (order.status === "delivered") {
      socket.emit("location:error", {
        message: "Cannot update location for a delivered order",
      });
      return;
    }

    const location = await Location.create({
      order: orderId,
      deliveryAgent: socket.user.id,
      latitude,
      longitude,
    });

    socket.emit("location:update:success", {
      orderId,
      latitude: location.latitude,
      longitude: location.longitude,
      timestamp: location.timestamp,
    });

    const locationData = {
      orderId,
      latitude: location.latitude,
      longitude: location.longitude,
      timestamp: location.timestamp,
    };

    io.to(`order:${orderId}`).emit("location:updated", locationData);
    io.to("admin:monitoring").emit(
      "admin:location:updated",
      locationData
    );
    
  } catch (error) {
    console.error("Location update error:", error);

    socket.emit("location:error", {
      message: "Failed to process location update",
    });
  }
};

module.exports = {
  handleLocationUpdate,
};
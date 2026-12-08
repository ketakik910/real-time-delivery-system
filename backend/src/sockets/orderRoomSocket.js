const Order = require("../models/Order");

const handleJoinOrder = async (socket, data) => {
  try {
    if (socket.user.role !== "customer") {
      socket.emit("order:error", {
        message: "Only customers can join order tracking rooms",
      });
      return;
    }

    const orderId = data?.orderId;

    if (!orderId) {
      socket.emit("order:error", {
        message: "Order ID is required",
      });
      return;
    }

    const order = await Order.findOne({
      _id: orderId,
      customer: socket.user.id,
    });

    if (!order) {
      socket.emit("order:error", {
        message: "Order not found",
      });
      return;
    }

    const roomName = `order:${orderId}`;

    socket.join(roomName);

    socket.emit("order:joined", {
      orderId,
      room: roomName,
    });

    console.log(
      `User ${socket.user.id} joined ${roomName}`
    );
  } catch (error) {
    console.error("Join order error:", error);

    socket.emit("order:error", {
      message: "Failed to join order tracking",
    });
  }
};

const handleJoinAdminMonitoring = (socket) => {
  if (socket.user.role !== "admin") {
    socket.emit("order:error", {
      message: "Only admins can access live monitoring",
      code: "FORBIDDEN",
    });
    return;
  }

  socket.join("admin:monitoring");

  socket.emit("admin:monitoring:joined", {
    room: "admin:monitoring",
  });

  console.log(
    `Admin ${socket.user.id} joined live monitoring`
  );
};

module.exports = {
  handleJoinOrder,
  handleJoinAdminMonitoring,
};
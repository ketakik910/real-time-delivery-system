const { Server } = require("socket.io");
const { CLIENT_URL } = require("../config/env");
const socketAuth = require("./socketAuth");
const { handleLocationUpdate } = require("./locationSocket");
const { handleJoinOrder,handleJoinAdminMonitoring, } = require("./orderRoomSocket");

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: CLIENT_URL,
      methods: ["GET", "POST"],
    },
  });

  io.use(socketAuth);

  io.on("connection", (socket) => {
    console.log(
      `Socket connected: ${socket.id} | User: ${socket.user.id} | Role: ${socket.user.role}`
    );

    socket.on("join:order", (data) => {
      handleJoinOrder(socket, data);
    });

    socket.on("location:update", (data) => {
      handleLocationUpdate(io, socket, data);
    });

    socket.on("join:admin-monitoring", () => {
      handleJoinAdminMonitoring(socket);
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = initializeSocket;
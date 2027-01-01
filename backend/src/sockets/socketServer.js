
const { Server } = require("socket.io");

const { CLIENT_URL } = require("../config/env");
const socketAuth = require("./socketAuth");
const { handleLocationUpdate } = require("./locationSocket");
const {
  handleJoinOrder,
  handleJoinAdminMonitoring,
} = require("./orderRoomSocket");
const { setIO } = require("./socketManager");

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: CLIENT_URL,
      methods: ["GET", "POST"],
    },
  });

  // Make the Socket.IO instance available to backend services.
  setIO(io);

  io.use(socketAuth);

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.user.id}`);

    // Every authenticated user gets a private notification room.
    socket.join(`user:${socket.user.id}`);

    socket.on("join:order", (data) => {
      handleJoinOrder(socket, data);
    });

    socket.on("location:update", (data) => {
      handleLocationUpdate(io, socket, data);
    });

    socket.on("join:admin-monitoring", () => {
      handleJoinAdminMonitoring(socket);
    });

    socket.on("disconnect", (reason) => {
      console.log(`Socket disconnected: ${socket.user.id}`, reason);
    });
  });

  return io;
};

module.exports = initializeSocket;

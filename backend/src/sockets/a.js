const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2YWI1MzQ3YTE3ZThlNWZiMTgwMjRkODgiLCJyb2xlIjoiY3VzdG9tZXIiLCJpYXQiOjE3OTA1MTk4MDQsImV4cCI6MTc5MDYwNjIwNCwiaXNzIjoiZGVsaXZlcnktdHJhY2tpbmctYXBpIn0.n9qPTSIkiIpz4-qzoyGhqXMM2vvLGyS7L7rl2muRjuM";

const socket = io("http://localhost:5000", {
  auth: {
    token,
  },
});

socket.on("connect", () => {
  console.log("Connected to server");
  console.log("Socket ID:", socket.id);

  socket.emit("join:order", {
    orderId: "6ab8eab4526d1035cccac256",
  });
});

socket.on("order:joined", (data) => {
  console.log("Joined order room:", data);
});

socket.on("order:error", (error) => {
  console.error("Order error:", error);
});

socket.on("location:updated", (data) => {
  console.log("LIVE LOCATION:", data);
});

socket.on("connect_error", (error) => {
  console.error("Connection failed:", error.message);
});

socket.on("disconnect", () => {
  console.log("Disconnected");
});
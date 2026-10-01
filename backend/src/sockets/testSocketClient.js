const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2YWI2ZDQ3MWU4OWU1MzllODFkMDgzNTAiLCJyb2xlIjoiZGVsaXZlcnlfYWdlbnQiLCJpYXQiOjE3OTA1MTU0NTUsImV4cCI6MTc5MDYwMTg1NSwiaXNzIjoiZGVsaXZlcnktdHJhY2tpbmctYXBpIn0.VUOkMzzojSji97KYJZ6ghoAuJwNdSI7JBWD7uNm8ric";

const socket = io("http://localhost:5000", {
  auth: {
    token,
  },
});

socket.on("connect", () => {
  console.log("Connected to server");
  console.log("Socket ID:", socket.id);

  setTimeout(() => {
    socket.emit("location:update", {
      orderId: "6ab8eab4526d1035cccac256",
      latitude: 19.0760,
      longitude: 72.8777,
    });
  }, 1000);

  setTimeout(() => {
    socket.emit("location:update", {
      orderId: "6ab8eab4526d1035cccac256",
      latitude: 19.0770,
      longitude: 72.8787,
    });
  }, 3000);

  setTimeout(() => {
    socket.emit("location:update", {
      orderId: "6ab8eab4526d1035cccac256",
      latitude: 19.0780,
      longitude: 72.8797,
    });
  }, 5000);
});

socket.on("location:update:success", (data) => {
  console.log("AGENT → Location saved:", data);
});

socket.on("location:error", (error) => {
  console.error("AGENT → Location error:", error);
});

socket.on("connect_error", (error) => {
  console.error("Connection failed:", error.message);
});
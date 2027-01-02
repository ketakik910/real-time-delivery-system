const express = require("express");
const cors = require("cors");
const errorMiddleware = require("./middleware/errorMiddleware");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const { sendSuccess } = require("./utils/apiResponse");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const orderRoutes = require("./routes/orderRoutes");
const Location = require("./models/Location");
const notificationRoutes = require("./routes/notificationRoutes");
const agentApplicationRoutes = require(
  "./routes/agentApplicationRoutes"
);

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  return sendSuccess({
    res,
    message: "Delivery API is running",
  });
});

app.get("/api/location", async (req, res) => {
  const all = await Location.find({});
  return sendSuccess({
    res,
    message: "Delivery API is running",
    data : all,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/notifications", notificationRoutes);
app.use(
  "/api/agent-applications",
  agentApplicationRoutes
);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
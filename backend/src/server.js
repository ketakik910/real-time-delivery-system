const app = require("./app");
const connectDB = require("./config/db");
const { PORT } = require("./config/env");

require("./models/User");
require("./models/Order");
require("./models/StatusLog");
require("./models/Location");

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

startServer();
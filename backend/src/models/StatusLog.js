const mongoose = require("mongoose");

const statusLogSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["placed", "picked_up", "in_transit", "delivered"],
      required: true,
    },

    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

statusLogSchema.index({ order: 1, timestamp: -1 });
module.exports = mongoose.model("StatusLog", statusLogSchema);
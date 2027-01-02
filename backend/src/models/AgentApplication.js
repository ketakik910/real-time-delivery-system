
const mongoose = require("mongoose");

const agentApplicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    vehicleType: {
      type: String,
      required: true,
      enum: ["bicycle", "motorcycle", "scooter", "car"],
    },

    status: {
      type: String,
      enum: ["pending", "processing", "approved", "rejected"],
      default: "pending",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
  },
  { timestamps: true }
);

// Only one pending/processing application per email.
agentApplicationSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["pending", "processing"] },
    },
  }
);

module.exports = mongoose.model(
  "AgentApplication",
  agentApplicationSchema
);

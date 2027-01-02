
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    phone: {
      type: String,
      trim: true,
    },

    role: {
      type: String,
      enum: ["customer", "delivery_agent", "admin"],
      default: "customer",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Agent invitation fields
    activationTokenHash: {
      type: String,
      select: false,
      default: undefined,
    },

    activationExpires: {
      type: Date,
      select: false,
      default: undefined,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

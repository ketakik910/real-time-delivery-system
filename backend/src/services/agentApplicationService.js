
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const AgentApplication = require("../models/AgentApplication");

const AppError = require("../utils/appError");

const generateActivationToken = require("../utils/generateActivationToken");

const {
  sendAgentInvitation,
} = require("./emailService");

// --------------------------------------------------
// Submit application
// --------------------------------------------------

const submitApplication = async (data) => {
  const email = data.email.toLowerCase().trim();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError(
      "An account with this email already exists",
      409,
      "EMAIL_ALREADY_EXISTS"
    );
  }

  const existingApplication = await AgentApplication.findOne({
    email,
    status: { $in: ["pending", "processing"] },
  });

  if (existingApplication) {
    throw new AppError(
      "An application with this email is already pending",
      409,
      "APPLICATION_ALREADY_EXISTS"
    );
  }

  const application = await AgentApplication.create({
    ...data,
    email,
    status: "pending",
  });

  return application;
};

// --------------------------------------------------
// List applications
// --------------------------------------------------

const getApplications = async ({
  page = 1,
  limit = 10,
  status,
}) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;

  const [applications, total] = await Promise.all([
    AgentApplication.find(filter)
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    AgentApplication.countDocuments(filter),
  ]);

  return {
    applications,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// --------------------------------------------------
// Get application by ID
// --------------------------------------------------

const getApplicationById = async (id) => {
  const application = await AgentApplication.findById(id)
    .populate("reviewedBy", "name email");

  if (!application) {
    throw new AppError(
      "Application not found",
      404,
      "APPLICATION_NOT_FOUND"
    );
  }

  return application;
};

// --------------------------------------------------
// Approve application
// --------------------------------------------------

const approveApplication = async (applicationId, adminId) => {
  const application = await AgentApplication.findOneAndUpdate(
    {
      _id: applicationId,
      status: "pending",
    },
    {
      $set: {
        status: "processing",
      },
    },
    { new: true }
  );

  if (!application) {
    throw new AppError(
      "Application not found or already reviewed",
      409,
      "APPLICATION_ALREADY_REVIEWED"
    );
  }

  try {
    const existingUser = await User.findOne({
      email: application.email,
    });
  
    if (existingUser) {
      throw new AppError(
        "An account with this email already exists",
        409,
        "EMAIL_ALREADY_EXISTS"
      );
    }

    const {
      token,
      tokenHash,
      expiresAt,
    } = generateActivationToken();

    // User model requires a password.
    // Create an unguessable placeholder hash until activation.
    const temporarySecret = crypto.randomBytes(32).toString("hex");

    const hashedPassword = await bcrypt.hash(temporarySecret, 12);

    const agent = await User.create({
      name: application.name,
      email: application.email,
      phone: application.phone,
      password: hashedPassword,
      role: "delivery_agent",
      isActive: false,
      activationTokenHash: tokenHash,
      activationExpires: expiresAt,
    });

    application.status = "approved";
    application.reviewedBy = adminId;
    application.reviewedAt = new Date();
    application.rejectionReason = null;

    await application.save();

    let emailSent = false;

    try {
      await sendAgentInvitation({
        email: agent.email,
        name: agent.name,
        token,
      });

      emailSent = true;
    } catch (error) {
      // The account is approved but still inactive.
      // Admin can use the resend invitation endpoint.
      console.error("Agent invitation email could not be sent.");
    }

    return {
      application,
      agent: {
        id: agent._id,
        name: agent.name,
        email: agent.email,
        role: agent.role,
        isActive: agent.isActive,
      },
      emailSent,
    };
  } catch (error) {
    // Restore application to pending if account creation failed.
    await AgentApplication.updateOne(
      {
        _id: applicationId,
        status: "processing",
      },
      {
        $set: {
          status: "pending",
        },
      }
    );

    throw error;
  }
};

// --------------------------------------------------
// Reject application
// --------------------------------------------------

const rejectApplication = async (
  applicationId,
  adminId,
  rejectionReason
) => {
  const application = await AgentApplication.findOneAndUpdate(
    {
      _id: applicationId,
      status: "pending",
    },
    {
      $set: {
        status: "rejected",
        reviewedBy: adminId,
        reviewedAt: new Date(),
        rejectionReason,
      },
    },
    { new: true, runValidators: true }
  );

  if (!application) {
    throw new AppError(
      "Application not found or already reviewed",
      409,
      "APPLICATION_ALREADY_REVIEWED"
    );
  }

  return application;
};

// --------------------------------------------------
// Resend invitation
// --------------------------------------------------

const resendInvitation = async (applicationId) => {
  const application = await AgentApplication.findOne({
    _id: applicationId,
    status: "approved",
  });

  if (!application) {
    throw new AppError(
      "Approved application not found",
      404,
      "APPLICATION_NOT_FOUND"
    );
  }

  const agent = await User.findOne({
    email: application.email,
    role: "delivery_agent",
    isActive: false,
  });

  if (!agent) {
    throw new AppError(
      "Inactive delivery agent account not found",
      404,
      "AGENT_ACCOUNT_NOT_FOUND"
    );
  }

  const {
    token,
    tokenHash,
    expiresAt,
  } = generateActivationToken();

  agent.activationTokenHash = tokenHash;
  agent.activationExpires = expiresAt;

  await agent.save();

  await sendAgentInvitation({
    email: agent.email,
    name: agent.name,
    token,
  });

  return {
    email: agent.email,
    emailSent: true,
  };
};

module.exports = {
  submitApplication,
  getApplications,
  getApplicationById,
  approveApplication,
  rejectApplication,
  resendInvitation,
};

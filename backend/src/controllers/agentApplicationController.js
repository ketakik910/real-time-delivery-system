
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const agentApplicationService = require("../services/agentApplicationService");

// Public: Submit application
const submitApplication = asyncHandler(async (req, res) => {
  const application =
    await agentApplicationService.submitApplication(req.body);

  return sendSuccess({
    res,
    statusCode: 201,
    message: "Application submitted successfully",
    data: { application },
  });
});

// Admin: List applications
const getApplications = asyncHandler(async (req, res) => {
  const result =
    await agentApplicationService.getApplications(req.query);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Applications fetched successfully",
    data: result,
  });
});

// Admin: Get application
const getApplicationById = asyncHandler(async (req, res) => {
  const application =
    await agentApplicationService.getApplicationById(req.params.id);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Application fetched successfully",
    data: { application },
  });
});

// Admin: Approve application
const approveApplication = asyncHandler(async (req, res) => {
  const result =
    await agentApplicationService.approveApplication(
      req.params.id,
      req.user.id
    );

  return sendSuccess({
    res,
    statusCode: 200,
    message: result.emailSent
      ? "Application approved and invitation sent"
      : "Application approved, but invitation email could not be sent. Please resend it.",
    data: result,
  });
});

// Admin: Reject application
const rejectApplication = asyncHandler(async (req, res) => {
  const application =
    await agentApplicationService.rejectApplication(
      req.params.id,
      req.user.id,
      req.body.rejectionReason
    );

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Application rejected successfully",
    data: { application },
  });
});

// Admin: Resend invitation
const resendInvitation = asyncHandler(async (req, res) => {
  const result =
    await agentApplicationService.resendInvitation(req.params.id);

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Invitation email sent successfully",
    data: result,
  });
});

module.exports = {
  submitApplication,
  getApplications,
  getApplicationById,
  approveApplication,
  rejectApplication,
  resendInvitation,
};

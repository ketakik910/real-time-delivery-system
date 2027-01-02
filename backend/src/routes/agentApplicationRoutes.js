
const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const controller = require("../controllers/agentApplicationController");

const {
  createApplicationSchema,
  rejectApplicationSchema,
  listApplicationsSchema,
} = require("../validators/agentApplicationValidator");

// Public application submission
router.post(
  "/",
  validate(createApplicationSchema),
  controller.submitApplication
);

// Admin routes
router.get(
  "/",
  authenticate,
  authorize("admin"),
  validate(listApplicationsSchema, "query"),
  controller.getApplications
);

router.get(
  "/:id",
  authenticate,
  authorize("admin"),
  controller.getApplicationById
);

router.patch(
  "/:id/approve",
  authenticate,
  authorize("admin"),
  controller.approveApplication
);

router.patch(
  "/:id/reject",
  authenticate,
  authorize("admin"),
  validate(rejectApplicationSchema),
  controller.rejectApplication
);

router.post(
  "/:id/resend-invitation",
  authenticate,
  authorize("admin"),
  controller.resendInvitation
);

module.exports = router;

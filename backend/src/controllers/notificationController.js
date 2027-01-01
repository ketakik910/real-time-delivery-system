
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");
const notificationService = require("../services/notificationService");
const AppError = require("../utils/appError");

const getNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number(req.query.limit) || 20)
  );

  const result = await notificationService.getUserNotifications(
    req.user.id,
    { page, limit }
  );

  return sendSuccess({
    res,
    message: "Notifications retrieved successfully",
    data: {
      notifications: result.notifications,
      unreadCount: result.unreadCount,
    },
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    },
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification =
    await notificationService.markNotificationAsRead(
      req.params.id,
      req.user.id
    );

  if (!notification) {

    throw new AppError(
      "Notification not found",
      404,
      "NOTIFICATION_NOT_FOUND"
    );
  }

  return sendSuccess({
    res,
    message: "Notification marked as read",
    data: {
      notification,
    },
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  const result =
    await notificationService.markAllNotificationsAsRead(
      req.user.id
    );

  return sendSuccess({
    res,
    message: "All notifications marked as read",
    data: result,
  });
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};

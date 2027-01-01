
const Notification = require("../models/Notification");
const { getIO } = require("../sockets/socketManager");

const createNotification = async (
  {
    recipient,
    title,
    message,
    type = "general",
    relatedOrder = null,
  },
  io = null
) => {
  // Always save the notification first.
  const notification = await Notification.create({
    recipient,
    title,
    message,
    type,
    relatedOrder,
  });

  // Use explicitly supplied Socket.IO instance or the shared instance.
  const socketIO = io || getIO();

  // Send instantly to the recipient's private room.
  if (socketIO) {
    socketIO
      .to(`user:${recipient}`)
      .emit("notification:new", notification.toObject());
  }

  return notification;
};

const getUserNotifications = async (
  userId,
  { page = 1, limit = 20 } = {}
) => {
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ recipient: userId })
      .populate("relatedOrder", "orderNumber status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments({ recipient: userId }),

    Notification.countDocuments({
      recipient: userId,
      isRead: false,
    }),
  ]);

  return {
    notifications,
    total,
    unreadCount,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

const markNotificationAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipient: userId,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );
};

const markAllNotificationsAsRead = async (userId) => {
  const result = await Notification.updateMany(
    {
      recipient: userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

module.exports = {
  createNotification,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};

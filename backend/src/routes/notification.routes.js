import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  listUserNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/notification.service.js";

const router = Router();
router.use(authenticate);

router.get("/", asyncHandler(async (req, res) => {
  const result = await listUserNotifications(req.user.id, req.query);
  return sendSuccess(res, {
    message: "Notifications fetched",
    data: result.items,
    pagination: result.pagination,
  });
}));

router.get("/unread-count", asyncHandler(async (req, res) => {
  const count = await getUnreadCount(req.user.id);
  return sendSuccess(res, { message: "Unread count fetched", data: { count } });
}));

router.patch("/read-all", asyncHandler(async (req, res) => {
  const data = await markAllNotificationsRead(req.user.id);
  return sendSuccess(res, { message: "All notifications marked as read", data });
}));

router.patch("/:id/read", asyncHandler(async (req, res) => {
  const data = await markNotificationRead(req.params.id, req.user.id);
  return sendSuccess(res, { message: "Notification marked as read", data });
}));

export default router;

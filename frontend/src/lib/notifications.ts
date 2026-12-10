import api from "@/lib/api";
import type { Notification } from "@/types/notification";

export const getNotifications = async (): Promise<Notification[]> => {
  const response = await api.get("/api/notifications/");
  return response.data;
};

export const getUnreadCount = async (): Promise<number> => {
  const response = await api.get("/api/notifications/unread-count/");
  return response.data.unread_count;
};

export const markAsRead = async (id: number) => {
  await api.patch(`/api/notifications/${id}/read/`);
};

export const markAllAsRead = async () => {
  await api.patch("/api/notifications/read-all/");
};
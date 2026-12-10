export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type: "organizer" | "booking" | "event";
  is_read: boolean;
  created_at: string;
}
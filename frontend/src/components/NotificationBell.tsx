"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, CheckCheck } from "lucide-react";

import { useAuth } from "@/app/auth-context";
import { getAuthToken } from "@/lib/api";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from "@/lib/notifications";

import type { Notification } from "@/types/notification";

export default function NotificationBell() {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    try {
      const [data, count] = await Promise.all([
        getNotifications(),
        getUnreadCount(),
      ]);

      setNotifications(data);
      setUnreadCount(count);
      setError("");
    } catch {
      setError("Unable to load notifications.");
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setOpen(false);
      return;
    }

    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout>;
    let active = true;

    const connect = () => {
      const token = getAuthToken();

      if (!token || !active) return;

      const baseUrl =
        process.env.NEXT_PUBLIC_WS_BASE_URL ||
        "ws://127.0.0.1:8000";

      socket = new WebSocket(
        `${baseUrl}/ws/notifications/?token=${encodeURIComponent(token)}`
      );

      socket.onopen = () => {
        if (active) void loadNotifications();
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.id && active) {
          void loadNotifications();
        }
      };

      socket.onclose = () => {
        if (active) {
          reconnectTimer = setTimeout(connect, 5000);
        }
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    void loadNotifications();
    connect();

    return () => {
      active = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, [user?.id, loadNotifications]);

  const handleRead = async (id: number) => {
    try {
      await markAsRead(id);
      await loadNotifications();
    } catch {
      setError("Unable to mark notification as read.");
    }
  };

  const handleReadAll = async () => {
    try {
      await markAllAsRead();
      await loadNotifications();
    } catch {
      setError("Unable to mark notifications as read.");
    }
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          if (!open) void loadNotifications();
        }}
        className="relative rounded-full p-2 hover:bg-gray-100"
      >
        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-xs text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-80 rounded-xl border bg-white text-gray-900 shadow-lg">
          <div className="flex items-center justify-between border-b p-4">
            <h3 className="font-semibold">Notifications</h3>

            <button
              onClick={handleReadAll}
              disabled={unreadCount === 0}
              className="flex items-center gap-1 text-xs text-indigo-600 disabled:opacity-40"
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          </div>

          {error && (
            <p className="p-3 text-sm text-red-600">{error}</p>
          )}

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-gray-500">
                No notifications yet.
              </p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => handleRead(notification.id)}
                  className={`block w-full border-b p-4 text-left hover:bg-gray-100 ${
                    !notification.is_read
                      ? "bg-indigo-50"
                      : "bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">
                      {notification.title}
                    </p>

                    {!notification.is_read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                    )}
                  </div>

                  <p className="mt-1 text-sm text-gray-600">
                    {notification.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {new Date(
                      notification.created_at
                    ).toLocaleString()}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useEffect } from "react";

export function useEventSocket(
  eventId: number,
  onUpdate: () => void
) {
  useEffect(() => {
    if (!Number.isInteger(eventId) || eventId <= 0) return;

    const baseUrl =
      process.env.NEXT_PUBLIC_WS_BASE_URL ||
      "ws://127.0.0.1:8000";

    let socket: WebSocket;
    let active = true;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    const connect = () => {
      if (!active) return;

      socket = new WebSocket(
        `${baseUrl}/ws/events/${eventId}/`
      );

      socket.onopen = () => {
        if (active) onUpdate();
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (active && data.type === "ticket_update") {
          onUpdate();
        }
      };

      socket.onclose = () => {
        if (active) {
          reconnectTimer = setTimeout(connect, 5000);
        }
      };

      socket.onerror = () => socket.close();
    };

    connect();

    return () => {
      active = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, [eventId, onUpdate]);
}
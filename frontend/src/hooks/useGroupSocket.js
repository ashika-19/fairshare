import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { API_URL, TOKEN_KEY } from "../api/client";
import { useAuth } from "../context/AuthContext";

/** Calls onUpdate when the group changes, and shows a toast for other people's actions. */
export default function useGroupSocket(groupId, onUpdate) {
  const { user } = useAuth();
  const callback = useRef(onUpdate);

  useEffect(() => {
    callback.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    if (!groupId || !user?.id) return undefined;

    const socket = io(API_URL, {
      auth: { token: localStorage.getItem(TOKEN_KEY) },
    });
    let connectedBefore = false;

    socket.on("connect", () => {
      socket.emit("group:join", Number(groupId));
      // After a dropped connection, reload to catch anything that was missed
      if (connectedBefore) callback.current?.();
      connectedBefore = true;
    });

    socket.on("group:updated", (event) => {
      if (Number(event.groupId) !== Number(groupId)) return;
      if (event.actorId !== user.id) toast(event.message, { icon: "🔔" });
      callback.current?.();
    });

    return () => {
      socket.emit("group:leave", Number(groupId));
      socket.disconnect();
    };
  }, [groupId, user?.id]);
}

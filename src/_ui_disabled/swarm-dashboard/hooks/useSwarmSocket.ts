import { useEffect } from "react";
import { io } from "socket.io-client";
import { useSwarmStore } from "../store/swarm.store";

export const useSwarmSocket = (businessId: string) => {
  const addEvent = useSwarmStore((s) => s.addEvent);

  useEffect(() => {
    const socket = io("http://localhost:3000");

    socket.emit("join", businessId);

    socket.on("swarm-event", (event) => {
      addEvent(event);
    });

    socket.on("swarm-live", (event) => {
      addEvent(event);
    });

    return () => {
      socket.disconnect();
    };
  }, [businessId]);
};

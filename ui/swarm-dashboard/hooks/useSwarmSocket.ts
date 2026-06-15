import { useEffect } from "react";
import { io } from "socket.io-client";
import { useSwarmStore } from "../store/swarm.store";

const socket = io("http://localhost:3000");

export function useSwarmSocket(businessId: string) {
  const addEvent = useSwarmStore((s) => s.addEvent);

  useEffect(() => {
    socket.emit("join", businessId);

    socket.on("swarm-event", (event) => {
      addEvent(event);
    });

    return () => {
      socket.off("swarm-event");
    };
  }, [businessId]);
}

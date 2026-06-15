import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export const useDagStream = (planId: string) => {
  const [nodes, setNodes] = useState<any[]>([]);

  useEffect(() => {
    const socket = io("/");

    socket.emit("dag:subscribe", { planId });

    socket.on("dag:update", (data) => {
      if (data.planId === planId) {
        setNodes(data.nodes);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [planId]);

  return nodes;
};

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

export function useSwarmDagStream() {
  const [nodes, setNodes] = useState<any[]>([]);
  const [edges, setEdges] = useState<any[]>([]);

  useEffect(() => {
    const socket = io();

    socket.on("swarm-event", (event) => {
      setNodes((prev) => {
        const exists = prev.find(n => n.id === event.nodeId);

        if (exists) {
          return prev.map(n =>
            n.id === event.nodeId
              ? { ...n, ...event.payload }
              : n
          );
        }

        return [
          ...prev,
          { id: event.nodeId, ...event.payload }
        ];
      });

      if (event.parentNodeId) {
        setEdges(prev => [
          ...prev,
          { from: event.parentNodeId, to: event.nodeId }
        ]);
      }
    });

    return () => socket.disconnect();
  }, []);

  return { nodes, edges };
}

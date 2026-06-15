import React from "react";
import { useSwarmDagStream } from "../hooks/useSwarmDagStream";

export function SwarmGraph() {
  const { nodes, edges } = useSwarmDagStream();

  return (
    <div className="w-full h-full bg-black text-white p-4">
      <h2 className="text-xl mb-4">🧠 Live DAG Execution Graph</h2>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <h3 className="text-green-400">Nodes</h3>
          {nodes.map((n) => (
            <div key={n.id} className="p-2 border border-gray-700 my-1">
              🔵 {n.id} — {n.type} — {n.status}
            </div>
          ))}
        </div>

        <div>
          <h3 className="text-blue-400">Edges</h3>
          {edges.map((e, i) => (
            <div key={i}>
              ➜ {e.from} → {e.to}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

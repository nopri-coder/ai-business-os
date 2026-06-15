import ReactFlow from "reactflow";
import { useSwarmStore } from "../store/swarm.store";

export const SwarmGraph = () => {
  const events = useSwarmStore((s) => s.events);

  const nodes = events
    .filter((e) => e.type === "task:start")
    .map((e) => ({
      id: e.taskId,
      data: { label: e.taskId },
      position: { x: Math.random() * 400, y: Math.random() * 400 },
    }));

  const edges = [];

  return (
    <div style={{ height: "600px" }}>
      <ReactFlow nodes={nodes} edges={edges} />
    </div>
  );
};

import { create } from "zustand";

interface SwarmNode {
  id: string;
  type: string;
  payload?: any;
}

interface SwarmEdge {
  from: string;
  to: string;
}

interface SwarmState {
  nodes: SwarmNode[];
  edges: SwarmEdge[];

  addEvent: (event: any) => void;
}

export const useSwarmStore = create<SwarmState>((set) => ({
  nodes: [],
  edges: [],

  addEvent: (event) =>
    set((state) => {
      if (event.type === "NODE_START") {
        return {
          nodes: [
            ...state.nodes,
            {
              id: event.nodeId,
              type: event.type,
              payload: event.payload,
            },
          ],
        };
      }

      if (event.type === "EDGE_CREATE") {
        return {
          edges: [
            ...state.edges,
            {
              from: event.parentNodeId,
              to: event.nodeId,
            },
          ],
        };
      }

      return state;
    }),
}));

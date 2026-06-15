export type SwarmEventType =
  | "NODE_START"
  | "NODE_COMPLETE"
  | "NODE_ERROR"
  | "NODE_THINK"
  | "NODE_TOOL"
  | "NODE_MEMORY"
  | "EDGE_CREATE"
  | "DAG_COMPLETE";

export interface SwarmEvent {
  id: string;
  businessId: string;
  jobId: string;

  type: SwarmEventType;

  nodeId?: string;
  parentNodeId?: string;

  payload?: any;

  timestamp: number;
}

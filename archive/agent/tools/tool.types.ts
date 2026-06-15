export interface SwarmTool {
  id: string;
  name: string;
  description: string;
  version: string;

  inputSchema?: any;

  execute: (input: any, context?: any) => Promise<any>;

  tags?: string[];

  owner?: string;

  cost?: number;
}

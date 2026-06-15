export interface MemoryRecord {
  id?: string;

  businessId: string;

  input: string;

  output: string;

  traceId: string;

  embedding?: number[];

  createdAt?: Date;
}

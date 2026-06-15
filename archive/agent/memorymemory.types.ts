export interface MemoryRecord {
  id?: string;
  businessId: string;
  content: string;
  embedding?: number[];
  metadata?: any;
  createdAt?: Date;
}

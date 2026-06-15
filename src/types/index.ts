export type JobStatus = "queued" | "processing" | "completed" | "failed";

export interface AIJob {
  jobId: string;
  status: JobStatus;
  response?: string;
  cost?: number;
}

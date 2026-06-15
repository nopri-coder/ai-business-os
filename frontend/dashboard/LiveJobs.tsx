import { useEffect, useState } from "react";
import { socket } from "./socket";

export interface LiveJob {
  jobId: string;
  status: string;
  response?: string;
  cost?: number;
}

export function useLiveJobs(
  businessId: string
) {
  const [jobs, setJobs] = useState<
    LiveJob[]
  >([]);

  useEffect(() => {
    socket.emit(
      "join-business",
      businessId
    );

    const handleUpdate = (
      data: LiveJob
    ) => {
      setJobs((prev) => {
        const filtered =
          prev.filter(
            (j) =>
              j.jobId !== data.jobId
          );

        return [
          ...filtered,
          data,
        ];
      });
    };

    socket.on(
      "job-update",
      handleUpdate
    );

    return () => {
      socket.off(
        "job-update",
        handleUpdate
      );
    };
  }, [businessId]);

  return jobs;
}
import { useEffect, useState } from "react";
import { socket } from "../socket/socket";
import { AIJob } from "../types";

export default function LiveJobs({ businessId }: { businessId: string }) {

  const [jobs, setJobs] = useState<AIJob[]>([]);

  useEffect(() => {

    socket.emit("join-business", businessId);

    socket.on("job-update", (data: AIJob) => {

      setJobs((prev) => {

        const exists = prev.find(j => j.jobId === data.jobId);

        if (!exists) {
          return [data, ...prev];
        }

        return prev.map(j =>
          j.jobId === data.jobId ? { ...j, ...data } : j
        );
      });
    });

    return () => {
      socket.off("job-update");
    };

  }, [businessId]);

  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <h2 className="text-lg font-bold mb-4">
        🔥 Live AI Jobs
      </h2>

      <div className="space-y-2">
        {jobs.map(job => (
          <div
            key={job.jobId}
            className="p-3 border rounded flex justify-between"
          >
            <div>
              <p className="font-semibold">
                Job #{job.jobId}
              </p>
              <p className="text-sm text-gray-500">
                {job.status}
              </p>
            </div>

            <div>
              {job.cost && (
                <span className="text-green-600">
                  ${job.cost.toFixed(4)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

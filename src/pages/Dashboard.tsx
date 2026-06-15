import { useEffect, useState } from "react";
import LiveJobs from "../components/LiveJobs";
import UsageChart from "../components/UsageChart";
import BillingCard from "../components/BillingCard";

export default function Dashboard() {

  const businessId = "b781d116-ddf0-4d1f-81cf-3d220d97dfe8";

  const [data, setData] = useState<any>(null);

  useEffect(() => {

    fetch(`/api/dashboard/${businessId}`)
      .then(res => res.json())
      .then(setData);

  }, []);

  if (!data) return <div>Loading...</div>;

  return (
    <div className="p-6 grid grid-cols-3 gap-4">

      <div className="col-span-1">
        <BillingCard
          plan={data.plan}
          billing={data.billing}
        />
      </div>

      <div className="col-span-2">
        <UsageChart businessId={businessId} />
      </div>

      <div className="col-span-3">
        <LiveJobs businessId={businessId} />
      </div>

    </div>
  );
}

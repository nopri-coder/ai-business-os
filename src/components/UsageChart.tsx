import { useEffect, useState } from "react";

export default function UsageChart({ businessId }: any) {

  const [data, setData] = useState<any[]>([]);

  useEffect(() => {

    fetch(`/api/dashboard/${businessId}`)
      .then(res => res.json())
      .then(res => setData(res.billing));

  }, [businessId]);

  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <h2 className="font-bold mb-3">📊 Billing Overview</h2>

      {data.map((item, i) => (
        <div key={i} className="flex justify-between py-1">
          <span>{item.month}</span>
          <span>${item.total_cost}</span>
        </div>
      ))}
    </div>
  );
}

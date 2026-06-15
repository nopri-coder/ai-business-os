"use client";

import { useEffect, useState } from "react";

export default function UsageChart() {

  const [data, setData] = useState([]);

  useEffect(() => {

    fetch("/api/dashboard/metrics/demo")
      .then(res => res.json())
      .then(setData);

  }, []);

  return (
    <div>
      <h2>AI Usage</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}

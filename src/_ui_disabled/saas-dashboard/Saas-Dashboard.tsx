import React from "react";

export const SaasDashboard = () => {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr" }}>
      <div>
        <h3>Workspace</h3>
      </div>

      <div>
        <h3>AI Swarm Engine</h3>
      </div>

      <div>
        <h3>Billing & Usage</h3>
      </div>
    </div>
  );
};

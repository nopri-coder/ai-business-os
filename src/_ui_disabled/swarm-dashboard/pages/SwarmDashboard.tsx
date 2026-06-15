import { useSwarmSocket } from "../hooks/useSwarmSocket";
import { SwarmGraph } from "../components/SwarmGraph";
import { LiveTokenStream } from "../components/LiveTokenStream";

export const SwarmDashboard = () => {
  const businessId = "demo-business";

  useSwarmSocket(businessId);

  return (
    <div className="grid grid-cols-2 h-screen">
      <div>
        <SwarmGraph />
      </div>

      <div>
        <LiveTokenStream />
      </div>
    </div>
  );
};

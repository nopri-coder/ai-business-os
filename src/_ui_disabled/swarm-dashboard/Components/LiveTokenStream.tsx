import { useSwarmStore } from "../store/swarm.store";

export const LiveTokenStream = () => {
  const events = useSwarmStore((s) => s.events);

  const tokens = events.filter((e) => e.type === "token");

  return (
    <div className="p-4 bg-black text-green-400 h-full overflow-auto">
      {tokens.map((t, i) => (
        <span key={i}>{t.token}</span>
      ))}
    </div>
  );
};

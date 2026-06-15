import { create } from "zustand";

export type SwarmEvent =
  | { type: "task:start"; taskId: string }
  | { type: "task:complete"; taskId: string; output: any }
  | { type: "token"; taskId: string; token: string };

type State = {
  events: SwarmEvent[];
  addEvent: (e: SwarmEvent) => void;
};

export const useSwarmStore = create<State>((set) => ({
  events: [],
  addEvent: (e) =>
    set((state) => ({
      events: [...state.events, e],
    })),
}));

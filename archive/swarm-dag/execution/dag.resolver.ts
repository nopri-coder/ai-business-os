import { SwarmTask } from "./execution.types";

export class DagResolver {
  resolve(tasks: SwarmTask[]) {
    const resolved: SwarmTask[][] = [];
    const completed = new Set<string>();

    while (completed.size < tasks.length) {
      const ready = tasks.filter((t) => {
        if (completed.has(t.id)) return false;

        return (
          !t.dependsOn ||
          t.dependsOn.every((d) => completed.has(d))
        );
      });

      resolved.push(ready);

      ready.forEach((t) => completed.add(t.id));
    }

    return resolved;
  }
}

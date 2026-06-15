export class DAGExecutor {

async execute(
plan: any,
context: {
runNode: (node: any) => Promise<any>;
}
) {

const results: Record<string, any> = {};

const nodes = plan.nodes;

/**
 * =====================================================
 * EXECUTION LOOP (TOPOLOGICAL STYLE)
 * =====================================================
 */
while (Object.keys(results).length < nodes.length) {

  for (const node of nodes) {

    if (results[node.id]) continue;

    const deps = node.dependsOn || [];

    const ready = deps.every(
      (d: string) => results[d]
    );

    if (!ready) continue;

    const input = {
      ...node.input,
      dependencies: deps.map(
        (d: string) => results[d]
      ),
    };

    results[node.id] =
      await context.runNode({
        ...node,
        input,
      });
  }
}

return {
  plan,
  results,
  final:
    results["reflect"] ||
    results[nodes[nodes.length - 1].id],
};

}
}

export async function createPlan(
  prompt: string,
  tools: string[]
) {
  return {
    steps: [
      {
        type: "memory.get",
      },
      {
        type: "llm.generate",
      },
      {
        type: "memory.save",
      },
    ],
  };
}

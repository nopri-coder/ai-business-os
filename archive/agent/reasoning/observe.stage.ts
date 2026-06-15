export class ObserveStage {
  static async run({ memory, input }: any) {
    const past = await memory.search({
      businessId: input.businessId,
      query: input.message,
    });

    return {
      input: input.message,
      memory: past,
      contextSummary: past.slice(0, 5),
    };
  }
}

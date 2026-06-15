export class ActStage {
  static async run({ supervisor, plan, input }: any, stream?: any) {
    return supervisor.execute(
      {
        plan,
        input,
      },
      stream
    );
  }
}

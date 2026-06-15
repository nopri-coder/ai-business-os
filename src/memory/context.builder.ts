export class ContextBuilder {
  build(
    memories:
      any[] = []
  ) {
    if (
      !Array.isArray(
        memories
      )
    ) {
      return "";
    }

    return memories
      .map(
        (m) => `
INPUT:
${m.input || ""}

OUTPUT:
${m.output || ""}
`
      )
      .join("\n");
  }
}
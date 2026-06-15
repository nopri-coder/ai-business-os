export async function searchTool(args: any) {
  const { query } = args;

  // mock external search (bisa diganti serp api)
  return {
    results: [`Result for: ${query}`],
  };
}

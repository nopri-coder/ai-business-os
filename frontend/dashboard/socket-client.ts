export async function streamAI(businessId: string, message: string) {

  const res = await fetch("http://localhost:3000/api/ai/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ businessId, message })
  });

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    console.log(decoder.decode(value));
  }
}

export async function streamAI(
  businessId: string,
  message: string
) {
  const res = await fetch(
    "http://localhost:3000/api/ai/stream",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        businessId,
        message,
      }),
    }
  );

  if (!res.body) {
    throw new Error("Streaming not supported");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  let output = "";

  while (true) {
    const { value, done } = await reader.read();

    if (done) break;

    const chunk = decoder.decode(value);

    console.log("STREAM:", chunk);

    output += chunk;
  }

  return output;
}

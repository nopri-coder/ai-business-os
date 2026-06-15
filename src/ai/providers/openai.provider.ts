import OpenAI from "openai";
import { AIProvider } from "./base.provider";

export class OpenAIProvider
implements AIProvider
{
async generate(
prompt: string,
apiKey: string,
model = "gpt-4o"
): Promise<string> {
const client = new OpenAI({
apiKey,
});

const response =
  await client.chat.completions.create({
    model,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

return (
  response.choices?.[0]?.message?.content ||
  ""
);

}
}

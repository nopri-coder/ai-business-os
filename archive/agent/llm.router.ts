import { GoogleGenAI } from "@google/genai";
import { OpenAIStreamProvider } from "../streaming/openai.stream";

/**

* =====================================
* MULTI LLM ROUTER
* Gemini First
* OpenAI Fallback
* =====================================
  */

export async function routeLLM(
prompt: string,
config: any
) {
let provider =
config?.provider ||
process.env.DEFAULT_AI_PROVIDER ||
"gemini";

/**

* =====================================
* AUTO FALLBACK
* =====================================
  */
  if (
  provider === "openai" &&
  !process.env.OPENAI_API_KEY &&
  process.env.GEMINI_API_KEY
  ) {
  console.warn(
  "OPENAI_API_KEY missing, switching to Gemini"
  );

provider = "gemini";

}

console.log("LLM ROUTER");
console.log({
provider,
model: config?.model,
});

switch (provider) {
/**
* =====================================
* GEMINI
* =====================================
*/
case "gemini": {
const apiKey =
process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY_MISSING"
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
  });

  const model =
    config?.model ||
    "gemini-2.5-flash";

  const response =
    await ai.models.generateContent({
      model,
      contents: prompt,
    });

  const text =
    response.text || "";

  return {
    provider: "gemini",
    choices: [
      {
        message: {
          content: text,
        },
      },
    ],
  };
}

/**
 * =====================================
 * OPENAI
 * =====================================
 */
case "openai": {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY_MISSING"
    );
  }

  const openai =
    new OpenAIStreamProvider();

  let result = "";

  for await (const chunk of openai.streamRaw({
    apiKey:
      process.env.OPENAI_API_KEY,
    model:
      config?.model ||
      "gpt-4o-mini",
    prompt,
  })) {
    if (chunk.type === "token") {
      result += chunk.content;
    }
  }

  return {
    provider: "openai",
    choices: [
      {
        message: {
          content: result,
        },
      },
    ],
  };
}

default:
  throw new Error(
    `Unsupported provider: ${provider}`
  );

}
}

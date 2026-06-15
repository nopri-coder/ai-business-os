import { AIProvider }
from "./base.provider";

export class GrokProvider
implements AIProvider {

async generate(
prompt: string,
apiKey: string,
model?: string
): Promise<string> {

return `Grok Response: ${prompt}`;

}
}

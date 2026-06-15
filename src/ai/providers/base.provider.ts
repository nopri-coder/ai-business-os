export interface AIProvider {
generate(
prompt: string,
apiKey: string,
model?: string
): Promise<string>;
}

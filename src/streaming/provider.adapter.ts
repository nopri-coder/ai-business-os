export interface StreamCallback {
  onToken: (token: string) => void;
  onEnd: () => void;
  onError: (err: any) => void;
}

export interface StreamingProvider {
  stream(
    prompt: string,
    apiKey: string,
    model: string,
    cb: StreamCallback
  ): Promise<void>;
}

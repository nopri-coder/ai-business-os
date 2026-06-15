import { EventEmitter } from "events";

export class StreamManager {
  private streams = new Map<string, EventEmitter>();

  start(streamId: string) {
    const emitter = new EventEmitter();
    this.streams.set(streamId, emitter);
  }

  push(streamId: string, token: string) {
    this.streams.get(streamId)?.emit("token", token);
  }

  subscribe(streamId: string, cb: (t: string) => void) {
    const emitter = this.streams.get(streamId);
    if (!emitter) return;

    emitter.on("token", cb);
  }

  end(streamId: string) {
    const emitter = this.streams.get(streamId);
    emitter?.emit("end");
    this.streams.delete(streamId);
  }

  onEnd(streamId: string, cb: () => void) {
    const emitter = this.streams.get(streamId);
    emitter?.on("end", cb);
  }

  error(streamId: string, err: string) {
    const emitter = this.streams.get(streamId);
    emitter?.emit("error", err);
  }

  onError(streamId: string, cb: (e: string) => void) {
    const emitter = this.streams.get(streamId);
    emitter?.on("error", cb);
  }
}

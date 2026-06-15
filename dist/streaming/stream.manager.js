"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StreamManager = void 0;
const events_1 = require("events");
class StreamManager {
    streams = new Map();
    start(streamId) {
        const emitter = new events_1.EventEmitter();
        this.streams.set(streamId, emitter);
    }
    push(streamId, token) {
        this.streams.get(streamId)?.emit("token", token);
    }
    subscribe(streamId, cb) {
        const emitter = this.streams.get(streamId);
        if (!emitter)
            return;
        emitter.on("token", cb);
    }
    end(streamId) {
        const emitter = this.streams.get(streamId);
        emitter?.emit("end");
        this.streams.delete(streamId);
    }
    onEnd(streamId, cb) {
        const emitter = this.streams.get(streamId);
        emitter?.on("end", cb);
    }
    error(streamId, err) {
        const emitter = this.streams.get(streamId);
        emitter?.emit("error", err);
    }
    onError(streamId, cb) {
        const emitter = this.streams.get(streamId);
        emitter?.on("error", cb);
    }
}
exports.StreamManager = StreamManager;

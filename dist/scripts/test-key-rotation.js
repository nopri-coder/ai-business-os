"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const key_rotation_engine_1 = require("../ai/engines/key-rotation.engine");
async function run() {
    const engine = new key_rotation_engine_1.KeyRotationEngine();
    const key = await engine.getNextKey("gemini");
    console.log(key);
}
run();

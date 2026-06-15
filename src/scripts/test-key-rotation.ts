import { KeyRotationEngine }
from "../ai/engines/key-rotation.engine";

async function run() {
  const engine =
    new KeyRotationEngine();

  const key =
    await engine.getNextKey(
      "gemini"
    );

  console.log(key);
}

run();

import { describe, it, expect, vi } from "vite-plus/test";
import { computeCamera } from "../../adapters/scene/camera.ts";
import { drawRootScene } from "./character.ts";
import type { SpritePlacement } from "./sprites.ts";

function drawAt(elapsedSec: number) {
  const ctx = { fillStyle: "", fillRect: vi.fn() };
  const placements: SpritePlacement[] = [];
  drawRootScene(ctx as unknown as CanvasRenderingContext2D, {
    layout: { scale: 7, widthDots: 168, heightDots: 360 },
    camera: computeCamera(10, 360),
    sprites: { draw: (_ctx, placement) => placements.push(placement) },
    elapsedSec,
  });
  return { ctx, placements };
}

describe("drawRootScene", () => {
  it("植木鉢とキャラを 1 つずつ描き、キャラだけをコマ送りする", () => {
    const { placements } = drawAt(0.5);
    expect(placements).toMatchObject([
      { spriteId: "pot", frameIndex: 0 },
      { spriteId: "character", frameIndex: 3 },
    ]);
  });
  it("時間がたっても、水滴は 12 粒から増えない", () => {
    expect(drawAt(0).ctx.fillRect).toHaveBeenCalledTimes(12);
    expect(drawAt(3_600).ctx.fillRect).toHaveBeenCalledTimes(12);
  });
});

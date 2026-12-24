import { describe, it, expect, vi } from "vite-plus/test";
import { computeCamera } from "../../adapters/scene/camera.ts";
import { drawPlant } from "./drawPlant.ts";
import { COLORS } from "./palette.ts";
import type { SpritePlacement } from "./sprites.ts";

function drawAt(tipWorldDots: number) {
  const fillColors: string[] = [];
  const ctx = { fillStyle: "", fillRect: vi.fn(() => fillColors.push(ctx.fillStyle)) };
  const placements: SpritePlacement[] = [];
  drawPlant(ctx as unknown as CanvasRenderingContext2D, {
    layout: { scale: 7, widthDots: 168, heightDots: 360 },
    camera: computeCamera(tipWorldDots, 360),
    sprites: { draw: (_ctx, placement) => placements.push(placement) },
  });
  return { fillColors, placements };
}

describe("drawPlant", () => {
  it("茎を明るい緑と暗い緑で描く", () => {
    expect(new Set(drawAt(10).fillColors)).toEqual(new Set([COLORS.stemLight, COLORS.stemDark]));
  });
  it("見えている範囲の葉と花だけを描く", () => {
    const { placements } = drawAt(80);
    expect(placements.filter(({ spriteId }) => spriteId === "leaf")).toHaveLength(5);
    expect(placements.filter(({ spriteId }) => spriteId === "flower")).toHaveLength(2);
  });
  it("節目の数が絵のコマ数を超えたら、最後のコマを使い続ける", () => {
    for (const { frameIndex } of drawAt(1e6).placements) expect(frameIndex).toBe(0);
  });
});

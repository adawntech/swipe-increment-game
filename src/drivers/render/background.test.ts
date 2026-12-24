import { describe, it, expect } from "vite-plus/test";
import { computeCamera } from "../../adapters/scene/camera.ts";
import { heightToWorldDots } from "../../adapters/scene/worldScale.ts";
import { drawBackground } from "./background.ts";
import { COLORS, PALETTE } from "./palette.ts";

function drawAt(height: number) {
  const rects: { color: string; alpha: number; width: number; height: number }[] = [];
  const ctx = {
    fillStyle: "",
    globalAlpha: 1,
    fillRect(_left: number, _top: number, rectWidth: number, rectHeight: number) {
      rects.push({
        color: ctx.fillStyle,
        alpha: ctx.globalAlpha,
        width: rectWidth,
        height: rectHeight,
      });
    },
  };
  drawBackground(ctx as unknown as CanvasRenderingContext2D, {
    layout: { scale: 7, widthDots: 168, heightDots: 362 },
    camera: computeCamera(heightToWorldDots(height), 362),
    height,
    elapsedSec: 0,
  });
  return { ctx, bands: rects.filter((rect) => rect.width === 168), rects };
}

describe("drawBackground", () => {
  it("どの高さでも、帯が画面の縦を隙間なく埋め、パレットの色だけを使う", () => {
    for (const height of [0, 10_000, 1e8]) {
      const { bands, rects } = drawAt(height);
      expect(bands.reduce((sum, band) => sum + band.height, 0)).toBe(362);
      for (const { color } of rects) expect(PALETTE).toContain(color);
    }
  });
  it("どのステージも 4 色の帯で、段差を目立たせない", () => {
    for (const height of [0, 10_000, 1e8])
      expect(new Set(drawAt(height).bands.map((band) => band.color)).size).toBe(4);
  });
  it("青空と宇宙の境目では、宇宙を半分の濃さで重ね、描き終えたら濃さを戻す", () => {
    const { ctx, bands } = drawAt(1_000);
    expect(bands[0]).toMatchObject({ color: COLORS.skyTop, alpha: 1 });
    expect(bands.find((band) => band.color === COLORS.spaceTop)!.alpha).toBeCloseTo(0.5);
    expect(ctx.globalAlpha).toBe(1);
  });
});

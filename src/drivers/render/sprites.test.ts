import { describe, it, expect, vi } from "vite-plus/test";
import { ITEM_IDS } from "../../domain/state.ts";
import { PALETTE } from "./palette.ts";
import { SPRITE_DEFINITIONS, loadSprites, type SpriteDefinition } from "./sprites.ts";

const definition: SpriteDefinition = {
  imagePath: "/assets/test.png",
  frameWidthDots: 8,
  frameHeightDots: 6,
  frameCount: 4,
  framesPerSecond: 6,
  fallbackColor: "#ff0044",
};

function fakeContext() {
  return { drawImage: vi.fn(), fillRect: vi.fn(), fillStyle: "" };
}

function draw(atlas: Awaited<ReturnType<typeof loadSprites>>, frameIndex: number) {
  const ctx = fakeContext();
  atlas.draw(ctx as unknown as CanvasRenderingContext2D, {
    spriteId: "character",
    frameIndex,
    leftDots: 10,
    topDots: 20,
  });
  return ctx;
}

describe("SPRITE_DEFINITIONS", () => {
  it("アイテムごとのアイコンがある", () => {
    for (const itemId of ITEM_IDS) expect(SPRITE_DEFINITIONS[`icon-${itemId}`]).toBeDefined();
  });
  it("仮の色はパレットの色で、コマ数は 1 以上", () => {
    for (const sprite of Object.values(SPRITE_DEFINITIONS)) {
      expect(PALETTE).toContain(sprite.fallbackColor);
      expect(sprite.frameCount).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("loadSprites", () => {
  it("読み込めた画像は、指定のコマを切り出して描く", async () => {
    const image = {} as CanvasImageSource;
    const atlas = await loadSprites(
      { ...SPRITE_DEFINITIONS, character: definition },
      async () => image,
    );
    const ctx = draw(atlas, 2);
    expect(ctx.drawImage).toHaveBeenCalledWith(image, 16, 0, 8, 6, 10, 20, 8, 6);
    expect(ctx.fillRect).not.toHaveBeenCalled();
  });
  it("コマ番号がコマ数を超えたら最初に戻る", async () => {
    const image = {} as CanvasImageSource;
    const atlas = await loadSprites(
      { ...SPRITE_DEFINITIONS, character: definition },
      async () => image,
    );
    expect(draw(atlas, 5).drawImage).toHaveBeenCalledWith(image, 8, 0, 8, 6, 10, 20, 8, 6);
  });
  it("読み込めない画像は、仮の色の四角で描く", async () => {
    const atlas = await loadSprites({ ...SPRITE_DEFINITIONS, character: definition }, () =>
      Promise.reject(new Error("not found")),
    );
    const ctx = draw(atlas, 0);
    expect(ctx.fillStyle).toBe("#ff0044");
    expect(ctx.fillRect).toHaveBeenCalledWith(10, 20, 8, 6);
    expect(ctx.drawImage).not.toHaveBeenCalled();
  });
  it("画像はスプライトごとに 1 回だけ読み込む", async () => {
    const loadImage = vi.fn(async () => ({}) as CanvasImageSource);
    await loadSprites(SPRITE_DEFINITIONS, loadImage);
    expect(loadImage).toHaveBeenCalledTimes(Object.keys(SPRITE_DEFINITIONS).length);
  });
});

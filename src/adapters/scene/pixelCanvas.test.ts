import { describe, it, expect } from "vite-plus/test";
import { computePixelLayout, dotToCssPx } from "./pixelCanvas.ts";

const vp = (w: number, h: number, d: number) => ({ cssWidth: w, cssHeight: h, dpr: d });

describe("computePixelLayout", () => {
  it("iPhone 縦（390×844, dpr3）", () => {
    expect(computePixelLayout(vp(390, 844, 3))).toEqual({
      scale: 7,
      widthDots: 168,
      heightDots: 362,
    });
  });
  it("PC（1280×720, dpr1）", () => {
    expect(computePixelLayout(vp(1280, 720, 1))).toEqual({
      scale: 2,
      widthDots: 640,
      heightDots: 360,
    });
  });
  it("dpr 1.5 でも倍率は整数", () => {
    const l = computePixelLayout(vp(1000, 700, 1.5));
    expect(Number.isInteger(l.scale)).toBe(true);
  });
  it("どのサイズでも画面を隙間なく覆う", () => {
    for (const [w, h, d] of [
      [390, 844, 3],
      [1000, 700, 1.5],
      [333, 777, 2],
      [1, 1, 1],
    ] as const) {
      const l = computePixelLayout(vp(w, h, d));
      expect(l.widthDots * l.scale).toBeGreaterThanOrEqual(Math.round(w * d));
      expect(l.heightDots * l.scale).toBeGreaterThanOrEqual(Math.round(h * d));
    }
  });
  it("縦が 320 未満の小さい画面は倍率 1", () => {
    expect(computePixelLayout(vp(300, 200, 1))).toEqual({
      scale: 1,
      widthDots: 300,
      heightDots: 200,
    });
  });
  it("基準の縦ドット数を渡すとそれで倍率を決める", () => {
    expect(computePixelLayout(vp(1280, 720, 1), 100).scale).toBe(7);
  });
});

describe("dotToCssPx", () => {
  it("ドット座標を CSS ピクセルに直す", () => {
    const l = computePixelLayout(vp(390, 844, 3));
    expect(dotToCssPx(30, l, 3)).toBeCloseTo(70);
  });
});

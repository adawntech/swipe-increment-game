import { describe, it, expect } from "vite-plus/test";
import { backgroundBlend, heightToWorldDots, worldDotsToHeight } from "./worldScale.ts";

describe("worldScale", () => {
  it("境目の手前 10% から背景が混ざり始める", () => {
    expect(backgroundBlend(800)).toEqual({ from: "sky", to: "sky", progress: 0 });
    const mid = backgroundBlend(1_000);
    expect(mid.from).toBe("sky");
    expect(mid.to).toBe("space");
    expect(mid.progress).toBeCloseTo(0.5);
    expect(backgroundBlend(1_100)).toEqual({ from: "space", to: "space", progress: 0 });
  });
  it("世界のドット座標は境目で連続し、単調に増える", () => {
    expect(heightToWorldDots(1_000)).toBe(4_000);
    expect(heightToWorldDots(1_000 + 100)).toBeCloseTo(4_000 + 4);
    const xs = [0, 1, 999, 1_000, 1_001, 999_999, 1_000_000, 1e9].map(heightToWorldDots);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
  });
  it("worldDotsToHeight は heightToWorldDots の逆", () => {
    for (const h of [0, 5, 999, 1_000, 123_456, 1_000_000, 3e7])
      expect(worldDotsToHeight(heightToWorldDots(h))).toBeCloseTo(h, 6);
  });
});

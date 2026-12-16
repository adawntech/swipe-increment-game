import { describe, it, expect } from "vite-plus/test";
import { isDownSwipe } from "./swipeDetector.ts";

const p = (left: number, top: number, time: number) => ({ leftPx: left, topPx: top, timeMs: time });

describe("isDownSwipe", () => {
  it("真下に 40px・100ms は成立", () => {
    expect(isDownSwipe(p(0, 60, 0), p(0, 100, 100))).toBe(true);
  });
  it("39px は不成立", () => {
    expect(isDownSwipe(p(0, 61, 0), p(0, 100, 100))).toBe(false);
  });
  it("真横に近い（横と下の移動量が同じ）は不成立", () => {
    expect(isDownSwipe(p(0, 50, 0), p(50, 100, 100))).toBe(false);
  });
  it("斜め下でも、下の移動量が横より大きければ成立（左右どちらでも）", () => {
    expect(isDownSwipe(p(0, 50, 0), p(30, 100, 100))).toBe(true);
    expect(isDownSwipe(p(0, 50, 0), p(-30, 100, 100))).toBe(true);
  });
  it("上方向は不成立", () => {
    expect(isDownSwipe(p(0, 100, 0), p(0, 0, 100))).toBe(false);
  });
  it("700ms は成立、701ms は不成立", () => {
    expect(isDownSwipe(p(0, 0, 0), p(0, 100, 700))).toBe(true);
    expect(isDownSwipe(p(0, 0, 0), p(0, 100, 701))).toBe(false);
  });
  it("しきい値を渡すとそれで判定する", () => {
    const thresholds = { minDistancePx: 10, maxDurationMs: 50 };
    expect(isDownSwipe(p(0, 90, 0), p(0, 100, 50), thresholds)).toBe(true);
    expect(isDownSwipe(p(0, 90, 0), p(0, 100, 51), thresholds)).toBe(false);
  });
});

import { describe, it, expect } from "vite-plus/test";
import { isUpSwipe } from "./swipeDetector.ts";

const p = (left: number, top: number, time: number) => ({ leftPx: left, topPx: top, timeMs: time });

describe("isUpSwipe", () => {
  it("真上に 40px・100ms は成立", () => {
    expect(isUpSwipe(p(0, 100, 0), p(0, 60, 100))).toBe(true);
  });
  it("39px は不成立", () => {
    expect(isUpSwipe(p(0, 100, 0), p(0, 61, 100))).toBe(false);
  });
  it("真横に近い（横と上の移動量が同じ）は不成立", () => {
    expect(isUpSwipe(p(0, 100, 0), p(50, 50, 100))).toBe(false);
  });
  it("斜め上でも、上の移動量が横より大きければ成立（左右どちらでも）", () => {
    expect(isUpSwipe(p(0, 100, 0), p(30, 50, 100))).toBe(true);
    expect(isUpSwipe(p(0, 100, 0), p(-30, 50, 100))).toBe(true);
  });
  it("下方向は不成立", () => {
    expect(isUpSwipe(p(0, 0, 0), p(0, 100, 100))).toBe(false);
  });
  it("700ms は成立、701ms は不成立", () => {
    expect(isUpSwipe(p(0, 100, 0), p(0, 0, 700))).toBe(true);
    expect(isUpSwipe(p(0, 100, 0), p(0, 0, 701))).toBe(false);
  });
  it("しきい値を渡すとそれで判定する", () => {
    const thresholds = { minDistancePx: 10, maxDurationMs: 50 };
    expect(isUpSwipe(p(0, 100, 0), p(0, 90, 50), thresholds)).toBe(true);
    expect(isUpSwipe(p(0, 100, 0), p(0, 90, 51), thresholds)).toBe(false);
  });
});

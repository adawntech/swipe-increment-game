import { describe, it, expect } from "vite-plus/test";
import { particlePosition, scrolledDots, starCountAt } from "./backgroundParticles.ts";
import { computeCamera } from "./camera.ts";

describe("backgroundParticles", () => {
  const field = {
    canvasWidthDots: 168,
    canvasHeightDots: 360,
    particleWidthDots: 24,
    particleHeightDots: 8,
    driftDots: 0,
    scrollDots: 0,
  };
  it("カメラが先端を追い始めるまで背景は動かず、そのあとは伸びた分だけ流れる", () => {
    expect(scrolledDots(computeCamera(150, 360), 360)).toBe(0);
    expect(scrolledDots(computeCamera(160, 360), 360)).toBe(10);
  });
  it("星は宇宙の入口から出口へ向けて増え、上限を超えない", () => {
    const counts = [900, 1_000, 30_000, 1_000_000, 1e9].map((h) => starCountAt(h, 40));
    expect(counts[0]).toBe(counts[1]);
    expect(counts[2]).toBeGreaterThan(counts[1]);
    expect(counts.slice(3)).toEqual([40, 40]);
  });
  it("流れた分だけ右と下へ動く", () => {
    const start = particlePosition(0, field);
    const moved = particlePosition(0, { ...field, driftDots: 5, scrollDots: 7 });
    expect(moved).toEqual({ leftDots: start.leftDots + 5, topDots: start.topDots + 7 });
  });
  it("どれだけ流れても整数ドットで、画面のすぐ外までの範囲に戻る", () => {
    for (let index = 0; index < 40; index++) {
      const moved = { ...field, driftDots: 12_345.6, scrollDots: 9.9e9 };
      const { leftDots, topDots } = particlePosition(index, moved);
      expect(Number.isInteger(leftDots) && Number.isInteger(topDots)).toBe(true);
      expect(leftDots).toBeGreaterThanOrEqual(-24);
      expect(leftDots).toBeLessThan(168);
      expect(topDots).toBeGreaterThanOrEqual(-8);
      expect(topDots).toBeLessThan(360);
    }
  });
});

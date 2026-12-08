import { describe, it, expect } from "vite-plus/test";
import { defaultRng, fixedRng } from "./random.ts";

describe("random", () => {
  it("fixedRng は値を順に返し、最後の値を繰り返す", () => {
    const r = fixedRng(0.1, 0.9);
    expect([r(), r(), r()]).toEqual([0.1, 0.9, 0.9]);
  });
  it("defaultRng は 0 以上 1 未満を返す", () => {
    for (let i = 0; i < 100; i++) {
      const value = defaultRng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

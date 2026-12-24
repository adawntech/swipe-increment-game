import { describe, it, expect } from "vite-plus/test";
import { milestoneIndexAt } from "../../domain/stages.ts";
import { PRESENTATION_TUNING } from "../presentationTuning.ts";
import { flowerAt, leafAt, stemHorizontalOffsetDots } from "./plantShape.ts";
import { heightToWorldDots, worldDotsToHeight } from "./worldScale.ts";

describe("plantShape", () => {
  const { amplitudeDots, wavelengthDots } = PRESENTATION_TUNING.stem;
  it("茎の蛇行は同じ入力で同じ値、範囲は ±幅、整数", () => {
    for (const w of [0, 17, 12_345, 9.9e9]) {
      const x = stemHorizontalOffsetDots(w);
      expect(stemHorizontalOffsetDots(w)).toBe(x);
      expect(Number.isInteger(x)).toBe(true);
      expect(Math.abs(x)).toBeLessThanOrEqual(amplitudeDots);
    }
  });
  it("1 周期の中で左右の端まで振れる（はっきり蛇行する）", () => {
    const xs = Array.from({ length: wavelengthDots }, (_, i) => stemHorizontalOffsetDots(i));
    expect(Math.max(...xs)).toBe(amplitudeDots);
    expect(Math.min(...xs)).toBe(-amplitudeDots);
  });
  it("根元では茎は中央にあり、1 周期ごとに同じ形を繰り返す", () => {
    expect(stemHorizontalOffsetDots(0)).toBe(0);
    expect(stemHorizontalOffsetDots(17 + wavelengthDots * 1e8)).toBe(stemHorizontalOffsetDots(17));
  });
  it("葉は 16 ドットごと", () => {
    expect(leafAt(16)).not.toBeNull();
    expect(leafAt(17)).toBeNull();
  });
  it("花は 64 ドットごとで、葉と重ならない", () => {
    expect(flowerAt(72)).not.toBeNull();
    expect(flowerAt(64)).toBeNull();
    expect(leafAt(72)).toBeNull();
  });
  it("葉と花は、それぞれ左右交互に付く", () => {
    expect([16, 32, 48].map((dot) => leafAt(dot)!.side)).toEqual([1, -1, 1]);
    expect([72, 136, 200].map((dot) => flowerAt(dot)!.side)).toEqual([1, -1, 1]);
  });
  it("葉と花の見た目は、その位置の高さの節目で決まる", () => {
    const leafDot = Math.ceil(heightToWorldDots(60) / 16) * 16; // 50m の節目を越えた位置
    expect(leafAt(leafDot)!.variant).toBe(milestoneIndexAt(worldDotsToHeight(leafDot)));
    expect(leafAt(leafDot)!.variant).toBe(2);
    expect(flowerAt(leafDot + 24)!.variant).toBe(2);
  });
});

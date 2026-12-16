import { describe, it, expect } from "vite-plus/test";
import paletteHex from "../../../public/assets/palette.hex?raw";
import { COLORS, PALETTE } from "./palette.ts";

describe("palette", () => {
  it("32 色の #rrggbb で、重なりがない", () => {
    expect(PALETTE).toHaveLength(32);
    for (const color of PALETTE) expect(color).toMatch(/^#[0-9a-f]{6}$/);
    expect(new Set(PALETTE).size).toBe(32);
  });
  it("素材づくりに使う palette.hex と同じ色が同じ順に並ぶ", () => {
    const fromFile = paletteHex
      .trim()
      .split("\n")
      .map((hex) => `#${hex}`);
    expect(PALETTE).toEqual(fromFile);
  });
  it("用途ごとの色はすべてパレットの色", () => {
    for (const color of Object.values(COLORS)) expect(PALETTE).toContain(color);
  });
});

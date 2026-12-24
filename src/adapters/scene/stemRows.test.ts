import { describe, it, expect } from "vite-plus/test";
import { computeCamera } from "./camera.ts";
import { stemHorizontalOffsetDots } from "./plantShape.ts";
import { decorationPosition, stemRowSpan, stemRowsOnScreen } from "./stemRows.ts";

const layout = { scale: 7, widthDots: 168, heightDots: 360 };
const rowsAt = (tipWorldDots: number) => stemRowsOnScreen(computeCamera(tipWorldDots, 360), layout);

describe("stemRows", () => {
  it("低いうちは、地面のすぐ上から先端までの行を返す", () => {
    const rows = rowsAt(10);
    expect(rows).toHaveLength(10);
    expect(rows[0]).toMatchObject({ topDots: 260, worldDot: 10 });
    expect(rows.at(-1)).toMatchObject({ topDots: 269, worldDot: 1 });
  });
  it("低いうちは、伸びる途中の小数でも、描いた茎が上下に揺れない", () => {
    for (const tip of [10, 10.4, 10.5, 10.6, 11])
      expect(rowsAt(tip).at(-1)).toMatchObject({ topDots: 269, worldDot: 1 });
  });
  it("高くなっても、固定した先端から根元の領域までの行だけを返す", () => {
    const rows = rowsAt(9.9e9);
    expect(rows).toHaveLength(270 - 120);
    expect(rows[0]).toMatchObject({ topDots: 120, worldDot: 9.9e9 });
  });
  it("茎は画面の中央から蛇行の分だけずれ、3 ドットの太さになる", () => {
    const row = rowsAt(1_000)[0];
    expect(row).toMatchObject({ leftDots: 83 + stemHorizontalOffsetDots(1_000), widthDots: 3 });
  });
  it("下の行と 2 ドット以上ずれるときだけ、間を埋める", () => {
    expect(stemRowSpan(80, 81)).toEqual({ leftDots: 80, widthDots: 3 });
    expect(stemRowSpan(80, 85)).toEqual({ leftDots: 80, widthDots: 8 });
    expect(stemRowSpan(85, 80)).toEqual({ leftDots: 80, widthDots: 8 });
  });
  it("葉と花は、茎の左右の端に接し、縦はその行を中心に置く", () => {
    const row = { worldDot: 16, topDots: 100, leftDots: 80, widthDots: 3 };
    const size = { widthDots: 16, heightDots: 16 };
    expect(decorationPosition(row, 1, size)).toEqual({ leftDots: 83, topDots: 92 });
    expect(decorationPosition(row, -1, size)).toEqual({ leftDots: 64, topDots: 92 });
  });
});

import { describe, it, expect } from "vite-plus/test";
import { computeCamera, tipDotPosition } from "./camera.ts";
import { stemHorizontalOffsetDots } from "./plantShape.ts";

describe("camera", () => {
  it("低いうちは single で、先端は地面から伸びた分だけ上に描く", () => {
    expect(computeCamera(10, 360)).toEqual({
      mode: "single",
      rootRegionHeightDots: 90,
      tipScreenTopDots: 260,
      tipWorldDots: 10,
    });
  });
  it("先端がちょうど上から 1/3 なら、まだ single", () => {
    expect(computeCamera(150, 360).mode).toBe("single");
  });
  it("先端が上から 1/3 を超えたら split で先端の位置は固定", () => {
    const c = computeCamera(1_000, 360);
    expect(c.mode).toBe("split");
    expect(c.tipScreenTopDots).toBe(120);
    expect(c.rootRegionHeightDots).toBe(90);
    expect(c.tipWorldDots).toBe(1_000);
  });
  it("先端の画面上の位置は整数ドットに丸める", () => {
    expect(computeCamera(10.4, 360).tipScreenTopDots).toBe(260);
    expect(computeCamera(1_000, 361).tipScreenTopDots).toBe(120);
  });
  it("先端の位置は蛇行に沿って横にずれる", () => {
    const c = computeCamera(1_000, 360);
    expect(stemHorizontalOffsetDots(1_000)).not.toBe(0);
    expect(tipDotPosition(c, 168)).toEqual({
      leftDots: 84 + stemHorizontalOffsetDots(1_000),
      topDots: 120,
    });
  });
  it("キャンバスの幅が奇数でも、伸びる途中の小数でも、先端の横位置は整数ドットになる", () => {
    const c = computeCamera(1_000.9, 360);
    expect(tipDotPosition(c, 169).leftDots).toBe(84 + stemHorizontalOffsetDots(1_000));
  });
});

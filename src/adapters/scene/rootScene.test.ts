import { describe, it, expect } from "vite-plus/test";
import { computeCamera } from "./camera.ts";
import { rootScenePositions, waterDropPosition } from "./rootScene.ts";

const layout = { scale: 7, widthDots: 168, heightDots: 360 };
const sizes = { potWidthDots: 32, characterWidthDots: 24 };

describe("rootScene", () => {
  it("植木鉢は茎の真下に置き、上端を地面にそろえる", () => {
    const { pot } = rootScenePositions(computeCamera(10, 360), layout, sizes);
    expect(pot).toEqual({ leftDots: 84 - 16, topDots: 270 });
  });
  it("キャラは植木鉢の左隣に、水が鉢へ落ちるよう少し高く置く", () => {
    const { pot, character } = rootScenePositions(computeCamera(10, 360), layout, sizes);
    expect(character.leftDots + 24).toBe(pot.leftDots);
    expect(character.topDots).toBeLessThan(pot.topDots);
  });
  it("どれだけ高く伸びても、植木鉢とキャラの位置は変わらない", () => {
    const low = rootScenePositions(computeCamera(10, 360), layout, sizes);
    expect(rootScenePositions(computeCamera(9.9e9, 360), layout, sizes)).toEqual(low);
  });
  it("水滴はいつも、ジョウロの先から鉢の上端までの間の整数ドットにある", () => {
    const path = { spout: { leftDots: 68, topDots: 260 }, landing: { leftDots: 76, topDots: 270 } };
    for (let index = 0; index < 12; index++) {
      for (const elapsedSec of [0, 0.37, 12_345.6]) {
        const { leftDots, topDots } = waterDropPosition({ index, dropCount: 12, elapsedSec }, path);
        expect(Number.isInteger(leftDots) && Number.isInteger(topDots)).toBe(true);
        expect(leftDots).toBeGreaterThanOrEqual(68);
        expect(leftDots).toBeLessThanOrEqual(76);
        expect(topDots).toBeGreaterThanOrEqual(260);
        expect(topDots).toBeLessThanOrEqual(270);
      }
    }
  });
  it("水滴は時間とともに落ち、下まで来たらジョウロの先に戻る", () => {
    const path = { spout: { leftDots: 0, topDots: 0 }, landing: { leftDots: 100, topDots: 100 } };
    const at = (elapsedSec: number) =>
      waterDropPosition({ index: 0, dropCount: 12, elapsedSec }, path).topDots;
    expect([at(0), at(0.3), at(0.6)]).toEqual([0, 25, 0]);
  });
});

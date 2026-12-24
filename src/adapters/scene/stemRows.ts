// 画面に見えている茎の行と、葉・花を置く位置（design.md 7.3）
import { PRESENTATION_TUNING } from "../presentationTuning.ts";
import type { Camera } from "./camera.ts";
import type { PixelLayout } from "./pixelCanvas.ts";
import { stemHorizontalOffsetDots } from "./plantShape.ts";

/** 茎の横 1 行分。worldDot はその行の世界のドット座標 */
export interface StemRow {
  worldDot: number;
  topDots: number;
  leftDots: number;
  widthDots: number;
}

/** 下の行と 2 ドット以上ずれるときは、下の行まで横に延ばして線が途切れないようにする */
export function stemRowSpan(
  leftDots: number,
  belowLeftDots: number,
): { leftDots: number; widthDots: number } {
  const { thicknessDots } = PRESENTATION_TUNING.stem;
  const gapDots = Math.abs(leftDots - belowLeftDots);
  if (gapDots < 2) {
    return { leftDots, widthDots: thicknessDots };
  }
  return { leftDots: Math.min(leftDots, belowLeftDots), widthDots: thicknessDots + gapDots };
}

/** 先端から根元の領域の手前まで、上から順に返す */
export function stemRowsOnScreen(camera: Camera, layout: PixelLayout): StemRow[] {
  const groundTopDots = layout.heightDots - camera.rootRegionHeightDots;
  const rowCount = groundTopDots - camera.tipScreenTopDots;
  // single では丸めた画面の位置から逆に求める。別々に丸めると、伸びる間に茎が上下に揺れる
  const tipWorldDot = camera.mode === "single" ? rowCount : Math.floor(camera.tipWorldDots);
  const straightLeftDots =
    Math.floor(layout.widthDots / 2) - Math.floor(PRESENTATION_TUNING.stem.thicknessDots / 2);
  return Array.from({ length: rowCount }, (_, rowIndex) => {
    const worldDot = tipWorldDot - rowIndex;
    const leftDots = straightLeftDots + stemHorizontalOffsetDots(worldDot);
    const belowLeftDots = straightLeftDots + stemHorizontalOffsetDots(worldDot - 1);
    return {
      worldDot,
      topDots: camera.tipScreenTopDots + rowIndex,
      ...stemRowSpan(leftDots, belowLeftDots),
    };
  });
}

/** 葉・花の絵を、茎の端に接して、その行が縦の中心になるように置く */
export function decorationPosition(
  row: StemRow,
  side: -1 | 1,
  size: { widthDots: number; heightDots: number },
): { leftDots: number; topDots: number } {
  return {
    leftDots: side === 1 ? row.leftDots + row.widthDots : row.leftDots - size.widthDots,
    topDots: row.topDots - Math.floor(size.heightDots / 2),
  };
}

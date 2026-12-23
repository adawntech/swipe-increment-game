// 茎の蛇行と、葉・花の位置（design.md 7.3）。位置から毎回計算し、葉や花の 1 つ 1 つを状態として保存しない
import { milestoneIndexAt } from "../../domain/stages.ts";
import { PRESENTATION_TUNING } from "../presentationTuning.ts";
import { worldDotsToHeight } from "./worldScale.ts";

/** 茎に付く葉・花。side は茎のどちら側か（-1 が左、1 が右）、variant は到達した節目の数 */
interface StemDecoration {
  side: -1 | 1;
  variant: number;
}

/** 茎の中心が、まっすぐな位置から左右に何ドットずれるか */
export function stemHorizontalOffsetDots(worldDot: number): number {
  const { amplitudeDots, wavelengthDots } = PRESENTATION_TUNING.stem;
  // 先に 1 周期の中の位置へ直し、とても高い位置でも sin の誤差で形が崩れないようにする
  const phase = (worldDot % wavelengthDots) / wavelengthDots;
  return Math.round(amplitudeDots * Math.sin(2 * Math.PI * phase));
}

/** offsetDots から spacingDots ごとに、左右交互に付ける */
function decorationAt(
  worldDot: number,
  spacingDots: number,
  offsetDots: number,
): StemDecoration | null {
  if (worldDot % spacingDots !== offsetDots) {
    return null;
  }
  const isEven = Math.floor(worldDot / spacingDots) % 2 === 0;
  return { side: isEven ? -1 : 1, variant: milestoneIndexAt(worldDotsToHeight(worldDot)) };
}

export function leafAt(worldDot: number): StemDecoration | null {
  return decorationAt(worldDot, PRESENTATION_TUNING.plant.leafSpacingDots, 0);
}

export function flowerAt(worldDot: number): StemDecoration | null {
  const { flowerSpacingDots, flowerOffsetDots } = PRESENTATION_TUNING.plant;
  return decorationAt(worldDot, flowerSpacingDots, flowerOffsetDots);
}

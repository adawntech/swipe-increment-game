// 縮尺・世界のドット座標・背景の混ぜ方（design.md 5.4、ADR-0016）
import { STAGES, stageAt, type StageId } from "../../domain/stages.ts";
import { PRESENTATION_TUNING } from "../presentationTuning.ts";

const { dotsPerMeter, backgroundBlendRatio } = PRESENTATION_TUNING;

/** 各ステージの高さの範囲と縮尺。最後のステージは上に終わりがない */
const SEGMENTS = STAGES.map((stage, index) => ({
  fromHeight: stage.fromHeight,
  toHeight: STAGES[index + 1]?.fromHeight ?? Infinity,
  dotsPerMeter: dotsPerMeter[stage.id],
}));

/** 高さ → 世界のドット座標。下のステージから縮尺ごとに積み上げるので、境目で途切れない */
export function heightToWorldDots(height: number): number {
  let worldDots = 0;
  for (const segment of SEGMENTS) {
    const metersInSegment = Math.min(height, segment.toHeight) - segment.fromHeight;
    if (metersInSegment <= 0) {
      break;
    }
    worldDots += metersInSegment * segment.dotsPerMeter;
  }
  return worldDots;
}

/** heightToWorldDots の逆 */
export function worldDotsToHeight(worldDots: number): number {
  let remainingDots = worldDots;
  for (const segment of SEGMENTS) {
    const segmentDots = (segment.toHeight - segment.fromHeight) * segment.dotsPerMeter;
    if (remainingDots <= segmentDots) {
      return segment.fromHeight + remainingDots / segment.dotsPerMeter;
    }
    remainingDots -= segmentDots;
  }
  return Infinity;
}

/** 境目 b の前後（b × (1 ± backgroundBlendRatio)）で、背景を from から to へ直線的に混ぜる */
export function backgroundBlend(height: number): { from: StageId; to: StageId; progress: number } {
  for (let index = 1; index < STAGES.length; index++) {
    const boundary = STAGES[index].fromHeight;
    const blendStart = boundary * (1 - backgroundBlendRatio);
    const blendEnd = boundary * (1 + backgroundBlendRatio);
    if (height >= blendStart && height < blendEnd) {
      const progress = (height - blendStart) / (blendEnd - blendStart);
      return { from: STAGES[index - 1].id, to: STAGES[index].id, progress };
    }
  }
  const stage = stageAt(height);
  return { from: stage, to: stage, progress: 0 };
}

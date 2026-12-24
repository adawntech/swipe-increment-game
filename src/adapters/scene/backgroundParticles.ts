// 雲・星の位置と数（design.md 7.4）。番号から毎回計算し、1 つ 1 つを状態として保存しない
import { STAGES } from "../../domain/stages.ts";
import { PRESENTATION_TUNING } from "../presentationTuning.ts";
import type { Camera } from "./camera.ts";

export interface ParticleField {
  canvasWidthDots: number;
  canvasHeightDots: number;
  particleWidthDots: number;
  particleHeightDots: number;
  driftDots: number;
  scrollDots: number;
}

/** 番号ごとにこの割合ずつずらすと、数が増えても偏らずに散らばる（R2 列） */
const SPREAD_RATIO = { left: 0.7549, top: 0.5698 };

/** 先端を固定したことで、景色が下へ流れた距離 */
export function scrolledDots(camera: Camera, canvasHeightDots: number): number {
  if (camera.mode === "single") {
    return 0;
  }
  const groundTopDots = canvasHeightDots - camera.rootRegionHeightDots;
  return camera.tipWorldDots - (groundTopDots - camera.tipScreenTopDots);
}

/** 宇宙ステージは高さが 3 桁変わるので、対数で進み具合を測って星を少しずつ増やす */
export function starCountAt(height: number, maxStarCount: number): number {
  const { minStarCount } = PRESENTATION_TUNING.background;
  const spaceIndex = STAGES.findIndex((stage) => stage.id === "space");
  const spaceFrom = STAGES[spaceIndex].fromHeight;
  const spaceTo = STAGES[spaceIndex + 1].fromHeight;
  const climbedLog = Math.log(Math.max(height, spaceFrom) / spaceFrom);
  const progress = Math.min(1, climbedLog / Math.log(spaceTo / spaceFrom));
  return Math.round(minStarCount + (maxStarCount - minStarCount) * progress);
}

/** 画面の外へ出たら反対側のすぐ外から入り直す位置 */
function wrappedDots(startRatio: number, movedDots: number, canvasDots: number, sizeDots: number) {
  const loopDots = canvasDots + sizeDots;
  return Math.floor((startRatio * loopDots + movedDots) % loopDots) - sizeDots;
}

export function particlePosition(
  index: number,
  field: ParticleField,
): { leftDots: number; topDots: number } {
  const leftRatio = ((index + 0.5) * SPREAD_RATIO.left) % 1;
  const topRatio = ((index + 0.5) * SPREAD_RATIO.top) % 1;
  return {
    leftDots: wrappedDots(
      leftRatio,
      field.driftDots,
      field.canvasWidthDots,
      field.particleWidthDots,
    ),
    topDots: wrappedDots(
      topRatio,
      field.scrollDots,
      field.canvasHeightDots,
      field.particleHeightDots,
    ),
  };
}

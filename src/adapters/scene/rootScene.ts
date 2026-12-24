// 画面下部に固定して映す植木鉢・水やりキャラ・水滴の位置（design.md 7.2、7.4）
import { PRESENTATION_TUNING } from "../presentationTuning.ts";
import type { Camera } from "./camera.ts";
import type { PixelLayout } from "./pixelCanvas.ts";

export interface DotPosition {
  leftDots: number;
  topDots: number;
}

export interface RootScenePositions {
  pot: DotPosition;
  character: DotPosition;
  /** 水滴が出る場所（ジョウロの先）と、落ちる場所（鉢の上端） */
  waterPath: WaterPath;
}

export interface WaterPath {
  spout: DotPosition;
  landing: DotPosition;
}

export function rootScenePositions(
  camera: Camera,
  layout: PixelLayout,
  sizes: { potWidthDots: number; characterWidthDots: number },
): RootScenePositions {
  const { raisedDots, spoutTopDots, landingInsetDots } = PRESENTATION_TUNING.character;
  const potTopDots = layout.heightDots - camera.rootRegionHeightDots;
  const potLeftDots = Math.floor(layout.widthDots / 2) - Math.floor(sizes.potWidthDots / 2);
  const characterTopDots = potTopDots - raisedDots;
  return {
    pot: { leftDots: potLeftDots, topDots: potTopDots },
    character: { leftDots: potLeftDots - sizes.characterWidthDots, topDots: characterTopDots },
    waterPath: {
      spout: { leftDots: potLeftDots, topDots: characterTopDots + spoutTopDots },
      landing: { leftDots: potLeftDots + landingInsetDots, topDots: potTopDots },
    },
  };
}

/** 水滴を等間隔にずらして落とし続ける。経過時間から毎回計算し、1 粒ずつの状態は持たない */
export function waterDropPosition(
  drop: { index: number; dropCount: number; elapsedSec: number },
  { spout, landing }: WaterPath,
): DotPosition {
  const { waterFallSec } = PRESENTATION_TUNING.character;
  const progress = (drop.elapsedSec / waterFallSec + drop.index / drop.dropCount) % 1;
  return {
    leftDots: Math.round(spout.leftDots + (landing.leftDots - spout.leftDots) * progress),
    // 下へ行くほど速くして、重さがあるように見せる
    topDots: Math.round(spout.topDots + (landing.topDots - spout.topDots) * progress ** 2),
  };
}

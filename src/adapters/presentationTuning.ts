// 見せ方の調整値（development.md 3.6）。ゲームのルールの値は BALANCE に置く
import type { StageId } from "../domain/stages.ts";

export const PRESENTATION_TUNING = {
  /** 1m を何ドットで描くか。上のステージほど小さくして、伸びた距離を画面に収める */
  dotsPerMeter: { sky: 4, space: 0.04, stage3: 0.0004 } satisfies Record<StageId, number>,
  /** 境目の前後この割合の範囲で、背景を次のステージへ混ぜる */
  backgroundBlendRatio: 0.1,
} as const;

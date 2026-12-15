// 押した点と離した点から、上スワイプかを判定する（design.md 6.1）
import { PRESENTATION_TUNING } from "../presentationTuning.ts";

/** 画面の左端・上端からの距離（CSS ピクセル）と時刻 */
export interface PointerSample {
  leftPx: number;
  topPx: number;
  timeMs: number;
}

export interface SwipeThresholds {
  minDistancePx: number;
  maxDurationMs: number;
}

/** 十分な距離を、真上から ±45° 以内の向きに、短い時間で払ったら true */
export function isUpSwipe(
  start: PointerSample,
  end: PointerSample,
  thresholds: SwipeThresholds = PRESENTATION_TUNING.swipe,
): boolean {
  const upwardDistancePx = start.topPx - end.topPx;
  const sidewaysDistancePx = end.leftPx - start.leftPx;
  const durationMs = end.timeMs - start.timeMs;
  return (
    upwardDistancePx >= thresholds.minDistancePx &&
    upwardDistancePx > Math.abs(sidewaysDistancePx) &&
    durationMs <= thresholds.maxDurationMs
  );
}

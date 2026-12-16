// 押した点と離した点から、下スワイプかを判定する（design.md 6.1、ADR-0021）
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

/** 十分な距離を、真下から ±45° 以内の向きに、短い時間で払ったら true */
export function isDownSwipe(
  start: PointerSample,
  end: PointerSample,
  thresholds: SwipeThresholds = PRESENTATION_TUNING.swipe,
): boolean {
  const downwardDistancePx = end.topPx - start.topPx;
  const sidewaysDistancePx = end.leftPx - start.leftPx;
  const durationMs = end.timeMs - start.timeMs;
  return (
    downwardDistancePx >= thresholds.minDistancePx &&
    downwardDistancePx > Math.abs(sidewaysDistancePx) &&
    durationMs <= thresholds.maxDurationMs
  );
}

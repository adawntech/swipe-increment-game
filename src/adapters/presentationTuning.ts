// 見せ方の調整値（development.md 3.6）。ゲームのルールの値は BALANCE に置く
import type { StageId } from "../domain/stages.ts";

export const PRESENTATION_TUNING = {
  /** 作業用キャンバスの縦のドット数の目安。拡大倍率はこれを基準に整数で決める（design.md 7.0） */
  baseHeightDots: 320,
  /** 1m を何ドットで描くか。上のステージほど小さくして、伸びた距離を画面に収める */
  dotsPerMeter: { sky: 4, space: 0.04, stage3: 0.0004 } satisfies Record<StageId, number>,
  /** 境目の前後この割合の範囲で、背景を次のステージへ混ぜる */
  backgroundBlendRatio: 0.1,
  /** 下スワイプとみなす最短の移動距離と、押してから離すまでの最長の時間（design.md 6.1） */
  swipe: { minDistancePx: 40, maxDurationMs: 700 },
  /**
   * 見た目の高さが実際の高さへ近づく速さ（1 秒あたり）と、一致させる差。
   * 急成長の演出を出す秒数と、同時に出す最大の件数（design.md 7.2）
   */
  view: { followRatePerSec: 12, snapDistance: 0.01, critEffectDurationSec: 1, maxCritEffects: 10 },
  /** 根元の領域が画面の縦に占める割合と、先端を固定する位置（上からの割合）（design.md 7.2） */
  camera: { rootRegionRatio: 0.25, tipFixedRatio: 1 / 3 },
  /** 茎の蛇行の幅（中央から片側へ）、1 周期の長さ、茎の太さ（design.md 7.3） */
  stem: { amplitudeDots: 8, wavelengthDots: 96, thicknessDots: 3 },
  /** 葉と花を付ける間隔。花は葉と重ならないよう flowerOffsetDots だけずらす（design.md 7.3） */
  plant: { leafSpacingDots: 16, flowerSpacingDots: 64, flowerOffsetDots: 8 },
  /** 雲の数と流れる速さ、宇宙の入口での星の数。scrollRatio は植物に対して景色が流れる割合で、遠いものほど小さい */
  background: {
    cloudCount: 6,
    cloudDriftDotsPerSec: 2,
    cloudScrollRatio: 0.5,
    minStarCount: 12,
    starScrollRatio: 0.2,
  },
  /** キャラを鉢より高く置く分、ジョウロの先の高さ、水が落ちる鉢の端からの距離と、落ちきる秒数（design.md 7.4） */
  character: { raisedDots: 12, spoutTopDots: 2, landingInsetDots: 8, waterFallSec: 0.6 },
} as const;

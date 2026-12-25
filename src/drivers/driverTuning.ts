// ブラウザ側の調整値（development.md 3.6）。見せ方の値は PRESENTATION_TUNING、ゲームのルールの値は BALANCE に置く
export const DRIVER_TUNING = {
  /** 表示用の値（snapshot）を作り直すか確かめる間隔。毎フレーム作り直すと React の描き直しが多すぎる */
  uiRefreshMs: 100,
  /** 背景の雲・星と、ジョウロの水滴を同時に描く最大の数（design.md 7.4） */
  scene: { maxBackgroundParticles: 40, maxWaterDrops: 12 },
} as const;

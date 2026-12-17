// 描画側だけが持つ「見た目の高さ」と急成長の演出の状態。ゲームの状態には入れない（design.md 7.2）
import { PRESENTATION_TUNING } from "../presentationTuning.ts";

export interface CritEffect {
  grown: number;
  ageSec: number;
}

export interface ViewState {
  visualHeight: number;
  effects: CritEffect[];
  elapsedSec: number;
}

const tuning = PRESENTATION_TUNING.view;

export function createViewState(height: number): ViewState {
  return { visualHeight: height, effects: [], elapsedSec: 0 };
}

/** 見た目の高さを実際の高さへ指数的に近づけ、演出の年齢を進めて古いものを消す */
export function updateView(view: ViewState, actualHeight: number, dtSec: number): void {
  const followRatio = 1 - Math.exp(-tuning.followRatePerSec * dtSec);
  view.visualHeight += (actualHeight - view.visualHeight) * followRatio;
  if (Math.abs(actualHeight - view.visualHeight) < tuning.snapDistance) {
    view.visualHeight = actualHeight;
  }
  view.elapsedSec += dtSec;
  for (const effect of view.effects) effect.ageSec += dtSec;
  view.effects = view.effects.filter((effect) => effect.ageSec <= tuning.critEffectDurationSec);
}

/** 上限を超えたら古いものから消す */
export function addCritEffect(view: ViewState, grown: number): void {
  view.effects.push({ grown, ageSec: 0 });
  if (view.effects.length > tuning.maxCritEffects) {
    view.effects.splice(0, view.effects.length - tuning.maxCritEffects);
  }
}

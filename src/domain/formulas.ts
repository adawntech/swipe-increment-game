// 成長量・急成長・値段・買えるかどうかの計算式（design.md 5.2）
import { BALANCE } from "./balance.ts";
import type { GameState, ItemId } from "./state.ts";

const { swipe, crit, sprinkler, price } = BALANCE;

/** 急成長の確率が上限に届くレベル。上限の判定は小数の確率ではなくこのレベル（整数）で行う */
export const CRIT_CHANCE_MAX_LEVEL = Math.round(
  (crit.maxChance - crit.baseChance) / crit.chancePerLevel,
);

/** スワイプ 1 回で伸びる量（急成長を含まない） */
export function swipeGrowth(state: Readonly<GameState>): number {
  return swipe.baseGrowth * (1 + swipe.fertilizerEffect * state.items.swipeFertilizer);
}

/** スワイプで急成長が起きる確率（0〜1） */
export function critChance(state: Readonly<GameState>): number {
  const effectiveLevel = Math.min(state.items.critChance, CRIT_CHANCE_MAX_LEVEL);
  return crit.baseChance + crit.chancePerLevel * effectiveLevel;
}

/** 急成長したときに、スワイプの成長量に掛ける倍率 */
export function critMultiplier(state: Readonly<GameState>): number {
  return crit.baseMultiplier + crit.multiplierPerLevel * state.items.critPower;
}

/** スプリンクラーが 1 回動いたときに伸びる量 */
export function sprinklerGrowthPerTick(state: Readonly<GameState>): number {
  const fertilizerBonus = 1 + sprinkler.fertilizerEffect * state.items.sprinklerFertilizer;
  return state.items.sprinkler * sprinkler.growthPerUnit * fertilizerBonus;
}

/** スプリンクラーによる 1 秒あたりの成長量 */
export function growthPerSecond(state: Readonly<GameState>): number {
  return sprinklerGrowthPerTick(state) / sprinkler.intervalSec;
}

/** 次の 1 個の値段。丸めない（丸めるのは表示側） */
export function itemPrice(itemId: ItemId, ownedCount: number): number {
  return price.base[itemId] * price.growthRate ** ownedCount;
}

/** これ以上は買えない上限のレベルに達しているか。今は急成長の確率アップだけに上限がある */
export function isAtMaxLevel(state: Readonly<GameState>, itemId: ItemId): boolean {
  return itemId === "critChance" && state.items.critChance >= CRIT_CHANCE_MAX_LEVEL;
}

export function canBuy(state: Readonly<GameState>, itemId: ItemId): boolean {
  const nextPrice = itemPrice(itemId, state.items[itemId]);
  return Number.isFinite(nextPrice) && state.coins >= nextPrice && !isAtMaxLevel(state, itemId);
}

/** 伸びた距離で手に入るコイン */
export function coinsForGrowth(meters: number): number {
  return meters * BALANCE.coinsPerMeter;
}

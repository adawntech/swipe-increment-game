// プレイヤーの操作と時間の経過で、ゲームの状態を変える（design.md 5.3）
import { BALANCE } from "../domain/balance.ts";
import {
  canBuy,
  coinsForGrowth,
  critChance,
  critMultiplier,
  itemPrice,
  sprinklerGrowthPerTick,
  swipeGrowth,
} from "../domain/formulas.ts";
import type { Rng } from "../domain/random.ts";
import type { GameState, ItemId } from "../domain/state.ts";

export interface SwipeResult {
  grown: number;
  crit: boolean;
}

export interface TickResult {
  autoGrown: number;
}

/** 高さとコインを増やす共通処理 */
export function grow(state: GameState, meters: number): void {
  state.height += meters;
  state.coins += coinsForGrowth(meters);
}

export function swipe(state: GameState, rng: Rng): SwipeResult {
  const crit = rng() < critChance(state);
  const grown = crit ? swipeGrowth(state) * critMultiplier(state) : swipeGrowth(state);
  grow(state, grown);
  state.statistics.totalSwipes += 1;
  return { grown, crit };
}

/** 買えたら true。買えないときは状態を変えない */
export function buy(state: GameState, itemId: ItemId): boolean {
  if (!canBuy(state, itemId)) {
    return false;
  }
  state.coins -= itemPrice(itemId, state.items[itemId]);
  state.items[itemId] += 1;
  return true;
}

export function tick(state: GameState, dtSec: number, isVisible: boolean): TickResult {
  if (isVisible) {
    state.statistics.totalWatchSeconds += dtSec;
  }
  return { autoGrown: runSprinklers(state, dtSec) };
}

/** 残り秒から dt を引き、0 以下になるたびに 1 回分伸ばして間隔を足す。伸びた量を返す */
function runSprinklers(state: GameState, dtSec: number): number {
  const { intervalSec } = BALANCE.sprinkler;
  if (state.items.sprinkler === 0) {
    state.sprinklerRemainingSec = intervalSec;
    return 0;
  }
  let autoGrown = 0;
  state.sprinklerRemainingSec -= dtSec;
  while (state.sprinklerRemainingSec <= 0) {
    autoGrown += sprinklerGrowthPerTick(state);
    state.sprinklerRemainingSec += intervalSec;
  }
  grow(state, autoGrown);
  return autoGrown;
}

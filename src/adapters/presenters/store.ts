// ゲームの状態を持ち、変わったことを version で知らせる。React は version の変化を見て描き直す
import type { GameState } from "../../domain/state.ts";

export interface GameStore {
  getState(): GameState;
  /** 変更のたびに 1 増える */
  getVersion(): number;
  /** 状態を変えたあとに呼び出し側が呼ぶ */
  markChanged(): void;
}

export function createStore(initialState: GameState): GameStore {
  let version = 0;
  return {
    getState: () => initialState,
    getVersion: () => version,
    markChanged: () => {
      version += 1;
    },
  };
}

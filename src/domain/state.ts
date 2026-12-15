// ゲームの状態の型と初期値（design.md 4 章）
import { BALANCE } from "./balance.ts";
import { fillMissions } from "./missions.ts";
import { defaultRng, type Rng } from "./random.ts";

export const ITEM_IDS = [
  "swipeFertilizer",
  "sprinkler",
  "sprinklerFertilizer",
  "critChance",
  "critPower",
] as const;
export type ItemId = (typeof ITEM_IDS)[number];

export type MissionKind = "totalHeight" | "watchTime" | "swipeCount" | "sprinklerCount";

export interface Mission {
  id: string;
  kind: MissionKind;
  /** 目標値 */
  target: number;
  /** 出現時点の値（そこからの増分で進み具合を測る） */
  baseline: number;
  /** 報酬のコイン（出現時に決めて固定する） */
  reward: number;
  /** 達成して「受け取れる」状態か */
  completed: boolean;
}

export interface GameState {
  /** 保存形式のバージョン */
  version: number;
  /** 高さ（m） */
  height: number;
  coins: number;
  /** 各アイテムの所持数（レベル） */
  items: Record<ItemId, number>;
  statistics: {
    totalSwipes: number;
    /** 画面を開いて表示していた累計秒数 */
    totalWatchSeconds: number;
  };
  /** 常に 3 件（受け取ると同じ枠に補充する） */
  missions: Mission[];
  /** 何個目のミッションか（目標値の拡大に使う） */
  missionSerial: number;
  /** 次の自動成長までの残り秒 */
  sprinklerRemainingSec: number;
}

export const SAVE_VERSION = 1;

/** ミッションの種類は rng で選ぶ */
export function createInitialState(rng: Rng = defaultRng): GameState {
  const state: GameState = {
    version: SAVE_VERSION,
    height: 0,
    coins: 0,
    items: {
      swipeFertilizer: 0,
      sprinkler: 0,
      sprinklerFertilizer: 0,
      critChance: 0,
      critPower: 0,
    },
    statistics: { totalSwipes: 0, totalWatchSeconds: 0 },
    missions: [],
    missionSerial: 0,
    sprinklerRemainingSec: BALANCE.sprinkler.intervalSec,
  };
  fillMissions(state, rng);
  return state;
}

// UI に渡す、表示用の値のコピー。UI がゲームの状態を直接書き換えられないようにする
import { canBuy, growthPerSecond, isAtMaxLevel, itemPrice } from "../../domain/formulas.ts";
import { missionProgress } from "../../domain/missions.ts";
import {
  ITEM_IDS,
  type GameState,
  type ItemId,
  type Mission,
  type MissionKind,
} from "../../domain/state.ts";

export interface ItemSnapshot {
  ownedCount: number;
  price: number;
  canBuy: boolean;
  isAtMaxLevel: boolean;
}

export interface MissionSnapshot {
  id: string;
  kind: MissionKind;
  /** 出現時点からの増分 */
  current: number;
  target: number;
  reward: number;
  completed: boolean;
}

export interface GameSnapshot {
  height: number;
  coins: number;
  growthPerSecond: number;
  items: Record<ItemId, ItemSnapshot>;
  missions: MissionSnapshot[];
}

export function toSnapshot(state: Readonly<GameState>): GameSnapshot {
  return {
    height: state.height,
    coins: state.coins,
    growthPerSecond: growthPerSecond(state),
    items: Object.fromEntries(
      ITEM_IDS.map((itemId) => [itemId, toItemSnapshot(state, itemId)]),
    ) as Record<ItemId, ItemSnapshot>,
    missions: state.missions.map((mission) => toMissionSnapshot(state, mission)),
  };
}

function toItemSnapshot(state: Readonly<GameState>, itemId: ItemId): ItemSnapshot {
  const ownedCount = state.items[itemId];
  return {
    ownedCount,
    price: itemPrice(itemId, ownedCount),
    canBuy: canBuy(state, itemId),
    isAtMaxLevel: isAtMaxLevel(state, itemId),
  };
}

function toMissionSnapshot(state: Readonly<GameState>, mission: Mission): MissionSnapshot {
  const { current, target } = missionProgress(state, mission);
  return {
    id: mission.id,
    kind: mission.kind,
    current,
    target,
    reward: mission.reward,
    completed: mission.completed,
  };
}

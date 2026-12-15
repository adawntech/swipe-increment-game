// 保存データの形への変換と、壊れたデータの直し方（design.md 9 章）
import { BALANCE } from "../../domain/balance.ts";
import { MISSION_RULES, fillMissions } from "../../domain/missions.ts";
import type { Rng } from "../../domain/random.ts";
import {
  ITEM_IDS,
  SAVE_VERSION,
  createInitialState,
  type GameState,
  type Mission,
} from "../../domain/state.ts";

export const SAVE_KEY = "swipe-increment-game/save";

/** 保存できたら true。容量不足などの例外は外に出さず false を返す（警告はドライバー層が出す） */
export function saveToStorage(
  storage: Pick<Storage, "setItem">,
  state: Readonly<GameState>,
  nowMs: number,
): boolean {
  try {
    storage.setItem(SAVE_KEY, serialize(state, nowMs));
    return true;
  } catch {
    return false;
  }
}

/** 読み出せないとき（ストレージが使えない設定など）は、保存がないものとして扱う */
export function loadFromStorage(storage: Pick<Storage, "getItem">, rng: Rng): GameState {
  let savedText: string | null = null;
  try {
    savedText = storage.getItem(SAVE_KEY);
  } catch {
    // 保存がないときと同じく初期状態から始める
  }
  return deserialize(savedText, rng);
}

export function serialize(state: Readonly<GameState>, nowMs: number): string {
  return JSON.stringify({ ...state, savedAt: nowMs });
}

/** 読めないデータは初期状態にし、おかしな項目だけを初期値に戻す */
export function deserialize(savedText: string | null, rng: Rng): GameState {
  const saved = parseRecord(savedText);
  const initial = createInitialState(rng);
  if (saved === undefined || isFutureVersion(saved.version)) {
    return initial;
  }
  const items = asRecord(saved.items);
  const statistics = asRecord(saved.statistics);
  const state: GameState = {
    version: SAVE_VERSION,
    height: countOr(saved.height, initial.height),
    coins: countOr(saved.coins, initial.coins),
    items: Object.fromEntries(
      ITEM_IDS.map((itemId) => [itemId, countOr(items[itemId], initial.items[itemId])]),
    ) as GameState["items"],
    statistics: {
      totalSwipes: countOr(statistics.totalSwipes, initial.statistics.totalSwipes),
      totalWatchSeconds: countOr(
        statistics.totalWatchSeconds,
        initial.statistics.totalWatchSeconds,
      ),
    },
    missions: validMissions(saved.missions),
    missionSerial: countOr(saved.missionSerial, initial.missionSerial),
    sprinklerRemainingSec: countOr(saved.sprinklerRemainingSec, initial.sprinklerRemainingSec),
  };
  fillMissions(state, rng);
  return state;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): UnknownRecord {
  return isRecord(value) ? value : {};
}

function parseRecord(savedText: string | null): UnknownRecord | undefined {
  if (savedText === null) {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(savedText);
    return isRecord(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function isFutureVersion(version: unknown): boolean {
  return typeof version === "number" && version > SAVE_VERSION;
}

/** 有限の 0 以上の数ならその値、そうでなければ fallback */
function countOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function isMission(value: unknown): value is Mission {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.kind === "string" &&
    Object.hasOwn(MISSION_RULES, value.kind) &&
    [value.target, value.baseline, value.reward].every((number) => countOr(number, -1) >= 0) &&
    typeof value.completed === "boolean"
  );
}

/** 形の正しいものだけを、種類が重ならないように枠の数まで残す */
function validMissions(value: unknown): Mission[] {
  const missions = Array.isArray(value) ? value.filter(isMission) : [];
  const unique = missions.filter(
    (mission, index) => missions.findIndex((other) => other.kind === mission.kind) === index,
  );
  return unique.slice(0, BALANCE.mission.slotCount);
}

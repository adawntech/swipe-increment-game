// ミッションの種類ごとの決まり・進み具合・補充（design.md 5.3）
import { BALANCE } from "./balance.ts";
import { growthPerSecond, itemPrice } from "./formulas.ts";
import type { Rng } from "./random.ts";
import type { GameState, Mission, MissionKind } from "./state.ts";

export interface MissionRule {
  /** 今の値 */
  current(state: Readonly<GameState>): number;
  /** 出現時点の値。進み具合は current − baseline */
  baseline(state: Readonly<GameState>): number;
  target(state: Readonly<GameState>, missionSerial: number): number;
  reward(state: Readonly<GameState>, target: number): number;
}

const tuning = BALANCE.mission;

/** serial が serialsPerStep 増えるごとに growthRate 倍になる目標値 */
function scaledTarget(baseTarget: number, growthRate: number, missionSerial: number): number {
  return baseTarget * growthRate ** (missionSerial / tuning.serialsPerStep);
}

// 種類を足すときは、ここに 1 項目足す（development.md 2.2 の O）
export const MISSION_RULES: Record<MissionKind, MissionRule> = {
  totalHeight: {
    current: (state) => state.height,
    baseline: (state) => state.height,
    target: (_state, serial) =>
      scaledTarget(tuning.totalHeight.baseTarget, tuning.totalHeight.growthRate, serial),
    reward: (_state, target) => target * tuning.totalHeight.rewardPerTarget,
  },
  watchTime: {
    current: (state) => state.statistics.totalWatchSeconds,
    baseline: (state) => state.statistics.totalWatchSeconds,
    target: (_state, serial) => {
      const { baseMinutes, minutesPerSerial, maxMinutes } = tuning.watchTime;
      return Math.min(baseMinutes + minutesPerSerial * serial, maxMinutes) * 60;
    },
    reward: (state) =>
      growthPerSecond(state) * tuning.watchTime.rewardSeconds + tuning.watchTime.rewardBase,
  },
  swipeCount: {
    current: (state) => state.statistics.totalSwipes,
    baseline: (state) => state.statistics.totalSwipes,
    target: (_state, serial) =>
      scaledTarget(tuning.swipeCount.baseTarget, tuning.swipeCount.growthRate, serial),
    reward: (state, target) =>
      target * tuning.swipeCount.rewardPerTarget +
      growthPerSecond(state) * tuning.swipeCount.rewardSeconds,
  },
  // 台数は「今の台数が目標以上か」で判定するので、baseline は常に 0
  sprinklerCount: {
    current: (state) => state.items.sprinkler,
    baseline: () => 0,
    target: (state) => state.items.sprinkler + 1,
    reward: (state) =>
      itemPrice("sprinkler", state.items.sprinkler) * tuning.sprinklerCount.rewardPerPrice,
  },
};

/** 種類を選ぶときの並び。順を変えると同じ rng でも選ばれる種類が変わる */
const MISSION_KINDS: readonly MissionKind[] = [
  "totalHeight",
  "watchTime",
  "swipeCount",
  "sprinklerCount",
];

/** excludedKinds 以外から rng で種類を選んで作り、missionSerial を 1 増やす */
export function generateMission(state: GameState, excludedKinds: MissionKind[], rng: Rng): Mission {
  const candidates = MISSION_KINDS.filter((kind) => !excludedKinds.includes(kind));
  const kind = candidates[Math.floor(rng() * candidates.length)];
  const rule = MISSION_RULES[kind];
  const serial = state.missionSerial;
  const target = Math.ceil(rule.target(state, serial));
  state.missionSerial += 1;
  return {
    id: `m${serial}`,
    kind,
    target,
    baseline: rule.baseline(state),
    reward: Math.ceil(rule.reward(state, target)),
    completed: false,
  };
}

/** 種類が重ならないように、枠が埋まるまで足す */
export function fillMissions(state: GameState, rng: Rng): void {
  while (state.missions.length < tuning.slotCount) {
    const usedKinds = state.missions.map((existing) => existing.kind);
    state.missions.push(generateMission(state, usedKinds, rng));
  }
}

export function missionProgress(
  state: Readonly<GameState>,
  mission: Mission,
): { current: number; target: number } {
  const current = MISSION_RULES[mission.kind].current(state) - mission.baseline;
  return { current, target: mission.target };
}

/** 目標に届いたミッションを completed にする。報酬は claimMission まで入れない */
export function updateMissionCompletion(state: GameState): void {
  for (const mission of state.missions) {
    const progress = missionProgress(state, mission);
    mission.completed ||= progress.current >= progress.target;
  }
}

import { describe, it, expect } from "vite-plus/test";
import {
  fillMissions,
  generateMission,
  missionProgress,
  updateMissionCompletion,
} from "./missions.ts";
import { fixedRng } from "./random.ts";
import { createInitialState } from "./state.ts";
import { forceProgress } from "./testHelpers.ts";

describe("missions", () => {
  it("初期状態でミッションが 3 件あり、種類が重ならない", () => {
    const s = createInitialState(fixedRng(0));
    expect(s.missions).toHaveLength(3);
    expect(new Set(s.missions.map((m) => m.kind)).size).toBe(3);
  });
  it("最初のミッションは n = 0 で作られ、id は m0", () => {
    const s = createInitialState();
    s.missions = [];
    s.missionSerial = 0;
    const m = generateMission(s, ["watchTime", "swipeCount", "sprinklerCount"], fixedRng(0));
    expect(m.id).toBe("m0");
    expect(m.target).toBe(50);
    expect(s.missionSerial).toBe(1);
  });
  it("totalHeight は出現時点からの増分で進む", () => {
    const s = createInitialState();
    s.height = 100;
    s.missions = [];
    const m = generateMission(s, ["watchTime", "swipeCount", "sprinklerCount"], fixedRng(0));
    s.height = 130;
    expect(m.kind).toBe("totalHeight");
    expect(missionProgress(s, m).current).toBe(30);
  });
  it("sprinklerCount は今の台数で進み、目標は今の台数 + 1", () => {
    const s = createInitialState();
    s.items.sprinkler = 2;
    s.missions = [];
    const m = generateMission(s, ["totalHeight", "watchTime", "swipeCount"], fixedRng(0));
    expect(missionProgress(s, m)).toEqual({ current: 2, target: 3 });
  });
  it("達成すると completed になるが、報酬はまだ入らない", () => {
    const s = createInitialState();
    const m = generateMission(s, [], fixedRng(0));
    s.missions = [m];
    const coinsBefore = s.coins;
    forceProgress(s, m);
    updateMissionCompletion(s);
    expect(m.completed).toBe(true);
    expect(s.coins).toBe(coinsBefore);
  });
  it("報酬は出現時に固定され、あとで毎秒成長量が増えても変わらない", () => {
    const s = createInitialState();
    s.missions = [];
    const m = generateMission(s, ["totalHeight", "swipeCount", "sprinklerCount"], fixedRng(0));
    const reward = m.reward;
    s.items.sprinkler = 50;
    updateMissionCompletion(s);
    expect(m.reward).toBe(reward);
  });
  it("見守り時間の目標は 30 分で頭打ち", () => {
    const s = createInitialState();
    s.missions = [];
    s.missionSerial = 100;
    const m = generateMission(s, ["totalHeight", "swipeCount", "sprinklerCount"], fixedRng(0));
    expect(m.target).toBe(30 * 60);
  });
  it("fillMissions は空いた枠だけを、残りの種類で埋める", () => {
    const s = createInitialState(fixedRng(0));
    const kept = s.missions[1];
    s.missions = [kept];
    fillMissions(s, fixedRng(0.99));
    expect(s.missions).toHaveLength(3);
    expect(s.missions[0]).toBe(kept);
    expect(new Set(s.missions.map((m) => m.kind)).size).toBe(3);
  });
});

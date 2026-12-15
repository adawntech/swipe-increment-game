import { describe, it, expect } from "vite-plus/test";
import { updateMissionCompletion } from "../domain/missions.ts";
import { fixedRng } from "../domain/random.ts";
import { createInitialState } from "../domain/state.ts";
import { forceProgress } from "../domain/testHelpers.ts";
import { buy, claimMission, swipe, tick } from "./actions.ts";

describe("claimMission", () => {
  it("報酬が入り、同じ枠に新しいミッションが入る", () => {
    const s = createInitialState(fixedRng(0));
    const m = s.missions[1];
    forceProgress(s, m);
    updateMissionCompletion(s);
    const before = s.coins;
    expect(claimMission(s, m.id, fixedRng(0))).toBe(m.reward);
    expect(s.coins).toBe(before + m.reward);
    expect(s.missions[1].id).not.toBe(m.id);
    expect(s.missions).toHaveLength(3);
    expect(new Set(s.missions.map((x) => x.kind)).size).toBe(3);
  });
  it("未達成のミッションは受け取れない", () => {
    const s = createInitialState(fixedRng(0));
    expect(claimMission(s, s.missions[0].id, fixedRng(0))).toBe(0);
  });
  it("ないミッションの id では受け取れない", () => {
    const s = createInitialState(fixedRng(0));
    expect(claimMission(s, "unknown", fixedRng(0))).toBe(0);
  });
});

describe("操作の中の達成判定", () => {
  it("swipe の中で達成判定が行われる", () => {
    const s = createInitialState(fixedRng(0));
    const m = s.missions.find((x) => x.kind === "swipeCount")!;
    for (let i = 0; i < m.target; i++) swipe(s, fixedRng(0.99));
    expect(m.completed).toBe(true);
  });
  it("buy の中で達成判定が行われる", () => {
    const s = createInitialState(fixedRng(0.99));
    const m = s.missions.find((x) => x.kind === "sprinklerCount")!;
    s.coins = 100;
    buy(s, "sprinkler");
    expect(m.completed).toBe(true);
  });
  it("tick の中で達成判定が行われる", () => {
    const s = createInitialState(fixedRng(0));
    const m = s.missions.find((x) => x.kind === "watchTime")!;
    tick(s, m.target, true);
    expect(m.completed).toBe(true);
  });
});

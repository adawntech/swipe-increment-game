import { describe, it, expect } from "vite-plus/test";
import { fixedRng } from "../../domain/random.ts";
import { createInitialState } from "../../domain/state.ts";
import { toSnapshot } from "./snapshot.ts";

describe("snapshot", () => {
  it("snapshot は状態のコピーで、あとで状態を変えても変わらない", () => {
    const s = createInitialState(fixedRng(0));
    s.coins = 20;
    const snap = toSnapshot(s);
    s.coins = 0;
    s.missions[0].completed = true;
    expect(snap.coins).toBe(20);
    expect(snap.items.swipeFertilizer.canBuy).toBe(true);
    expect(snap.missions).toHaveLength(3);
    expect(snap.missions[0].completed).toBe(false);
  });
  it("上限に達したアイテムは isAtMaxLevel が true", () => {
    const s = createInitialState(fixedRng(0));
    s.items.critChance = 45;
    expect(toSnapshot(s).items.critChance.isAtMaxLevel).toBe(true);
  });
  it("アイテムの所持数・値段と、毎秒の成長量を持つ", () => {
    const s = createInitialState(fixedRng(0));
    s.items.sprinkler = 1;
    const snap = toSnapshot(s);
    expect(snap.items.sprinkler).toMatchObject({ ownedCount: 1, price: 15 * 1.15 });
    expect(snap.growthPerSecond).toBe(2);
  });
  it("ミッションの進み具合は出現時点からの増分", () => {
    const s = createInitialState(fixedRng(0));
    s.height = 30;
    const mission = toSnapshot(s).missions.find((m) => m.kind === "totalHeight")!;
    expect(mission).toMatchObject({ current: 30, target: 50, reward: 25, completed: false });
  });
});

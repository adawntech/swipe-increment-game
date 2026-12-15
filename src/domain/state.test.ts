import { describe, it, expect } from "vite-plus/test";
import { BALANCE } from "./balance.ts";
import { ITEM_IDS, SAVE_VERSION, createInitialState } from "./state.ts";

describe("createInitialState", () => {
  it("高さ・コイン・統計は 0 から始まる", () => {
    const s = createInitialState();
    expect(s.height).toBe(0);
    expect(s.coins).toBe(0);
    expect(s.statistics).toEqual({ totalSwipes: 0, totalWatchSeconds: 0 });
  });
  it("すべてのアイテムを 0 個持っている", () => {
    const s = createInitialState();
    for (const itemId of ITEM_IDS) expect(s.items[itemId]).toBe(0);
    expect(Object.keys(s.items)).toHaveLength(5);
  });
  it("ミッションは 3 件、次の自動成長まではスプリンクラーの間隔ぶん", () => {
    const s = createInitialState();
    expect(s.missions).toHaveLength(3);
    expect(s.missionSerial).toBe(3);
    expect(s.sprinklerRemainingSec).toBe(BALANCE.sprinkler.intervalSec);
    expect(s.version).toBe(SAVE_VERSION);
  });
  it("呼ぶたびに別の状態を返す（書き換えが他に漏れない）", () => {
    const a = createInitialState();
    a.items.sprinkler = 3;
    expect(createInitialState().items.sprinkler).toBe(0);
  });
});

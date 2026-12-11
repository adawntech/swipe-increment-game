import { describe, it, expect } from "vite-plus/test";
import { fixedRng } from "../domain/random.ts";
import { createInitialState } from "../domain/state.ts";
import { buy, grow, swipe, tick } from "./actions.ts";

describe("grow", () => {
  it("伸びた分だけ高さとコインが増える", () => {
    const s = createInitialState();
    grow(s, 3);
    expect(s.height).toBe(3);
    expect(s.coins).toBe(3);
  });
});

describe("swipe", () => {
  it("急成長しないとき 1m 伸び、1 コイン増え、回数が 1 増える", () => {
    const s = createInitialState();
    expect(swipe(s, fixedRng(0.99))).toEqual({ grown: 1, crit: false });
    expect(s.height).toBe(1);
    expect(s.coins).toBe(1);
    expect(s.statistics.totalSwipes).toBe(1);
  });
  it("乱数が確率未満なら急成長して 10m 伸びる", () => {
    const s = createInitialState();
    expect(swipe(s, fixedRng(0.01))).toEqual({ grown: 10, crit: true });
  });
});

describe("buy", () => {
  it("買えるとき値段を引いて所持数を増やす", () => {
    const s = createInitialState();
    s.coins = 20;
    expect(buy(s, "swipeFertilizer")).toBe(true);
    expect(s.coins).toBe(10);
    expect(s.items.swipeFertilizer).toBe(1);
  });
  it("買えないとき何も変えない", () => {
    const s = createInitialState();
    s.coins = 5;
    expect(buy(s, "sprinkler")).toBe(false);
    expect(s.coins).toBe(5);
    expect(s.items.sprinkler).toBe(0);
  });
});

describe("tick", () => {
  it("スプリンクラー 1 台で 1 秒ごとに 2m 伸びる", () => {
    const s = createInitialState();
    s.items.sprinkler = 1;
    expect(tick(s, 0.5, true).autoGrown).toBe(0);
    expect(tick(s, 0.5, true).autoGrown).toBe(2);
    expect(s.height).toBe(2);
    expect(s.coins).toBe(2);
  });
  it("dt が 2.5 秒なら 2 回分伸びる", () => {
    const s = createInitialState();
    s.items.sprinkler = 1;
    expect(tick(s, 2.5, true).autoGrown).toBe(4);
  });
  it("スプリンクラー 0 台なら伸びず、残り秒は間隔のまま", () => {
    const s = createInitialState();
    tick(s, 5, true);
    expect(s.height).toBe(0);
    expect(s.sprinklerRemainingSec).toBe(1);
  });
  it("表示中だけ見守り時間が増える", () => {
    const s = createInitialState();
    tick(s, 0.2, true);
    tick(s, 0.2, false);
    expect(s.statistics.totalWatchSeconds).toBeCloseTo(0.2);
  });
});

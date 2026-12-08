import { describe, it, expect } from "vite-plus/test";
import {
  CRIT_CHANCE_MAX_LEVEL,
  canBuy,
  coinsForGrowth,
  critChance,
  critMultiplier,
  growthPerSecond,
  isAtMaxLevel,
  itemPrice,
  sprinklerGrowthPerTick,
  swipeGrowth,
} from "./formulas.ts";
import { createInitialState } from "./state.ts";

describe("formulas", () => {
  it("初期状態のスワイプ成長量は 1m", () => {
    expect(swipeGrowth(createInitialState())).toBe(1);
  });
  it("スワイプ用肥料 Lv2 で 3m", () => {
    const s = createInitialState();
    s.items.swipeFertilizer = 2;
    expect(swipeGrowth(s)).toBe(3);
  });
  it("急成長の確率は初期 5%、Lv3 で 8%", () => {
    const s = createInitialState();
    expect(critChance(s)).toBeCloseTo(0.05);
    s.items.critChance = 3;
    expect(critChance(s)).toBeCloseTo(0.08);
  });
  it("急成長の確率は 50% で頭打ち", () => {
    const s = createInitialState();
    s.items.critChance = 100;
    expect(critChance(s)).toBeCloseTo(0.5);
  });
  it("急成長の倍率は初期 10、Lv2 で 14", () => {
    const s = createInitialState();
    expect(critMultiplier(s)).toBe(10);
    s.items.critPower = 2;
    expect(critMultiplier(s)).toBe(14);
  });
  it("スプリンクラー 3 台・肥料 Lv2 で 1 回 12m", () => {
    const s = createInitialState();
    s.items.sprinkler = 3;
    s.items.sprinklerFertilizer = 2;
    expect(sprinklerGrowthPerTick(s)).toBe(12);
    expect(growthPerSecond(s)).toBe(12);
  });
  it("スプリンクラー 0 台なら毎秒 0m", () => {
    expect(growthPerSecond(createInitialState())).toBe(0);
  });
  it("値段は 基本価格 × 1.15^所持数", () => {
    expect(itemPrice("sprinkler", 0)).toBe(15);
    expect(itemPrice("sprinkler", 2)).toBeCloseTo(15 * 1.15 ** 2);
  });
  it("コインが足りなければ買えない", () => {
    const s = createInitialState();
    s.coins = 9;
    expect(canBuy(s, "swipeFertilizer")).toBe(false);
    s.coins = 10;
    expect(canBuy(s, "swipeFertilizer")).toBe(true);
  });
  it("上限に届くレベルは 45", () => {
    expect(CRIT_CHANCE_MAX_LEVEL).toBe(45);
  });
  it("急成長の確率アップは Lv45 で上限、Lv44 ではまだ上限でない", () => {
    const s = createInitialState();
    s.items.critChance = 44;
    expect(isAtMaxLevel(s, "critChance")).toBe(false);
    s.items.critChance = 45;
    expect(isAtMaxLevel(s, "critChance")).toBe(true);
  });
  it("上限のないアイテムは、いくつ持っていても上限にならない", () => {
    const s = createInitialState();
    s.items.sprinkler = 1_000;
    expect(isAtMaxLevel(s, "sprinkler")).toBe(false);
  });
  it("急成長の確率が上限なら確率アップは買えない", () => {
    const s = createInitialState();
    s.items.critChance = 45;
    s.coins = 1e300;
    expect(canBuy(s, "critChance")).toBe(false);
  });
  it("上限の 1 つ手前（Lv44）なら確率アップを買える", () => {
    const s = createInitialState();
    s.items.critChance = 44;
    s.coins = 1e300;
    expect(canBuy(s, "critChance")).toBe(true);
  });
  it("値段が Infinity になったら買えない", () => {
    const s = createInitialState();
    s.items.sprinkler = 10_000;
    s.coins = Number.MAX_VALUE;
    expect(canBuy(s, "sprinkler")).toBe(false);
  });
  it("1m で 1 コイン", () => {
    expect(coinsForGrowth(7)).toBe(7);
  });
});

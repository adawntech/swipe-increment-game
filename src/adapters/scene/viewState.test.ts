import { describe, it, expect } from "vite-plus/test";
import { addCritEffect, createViewState, updateView } from "./viewState.ts";

describe("viewState", () => {
  it("最初の見た目の高さは実際の高さと同じで、演出はない", () => {
    expect(createViewState(42)).toEqual({ visualHeight: 42, effects: [], elapsedSec: 0 });
  });
  it("見た目の高さは実際の高さに近づき、追い越さない", () => {
    const v = createViewState(0);
    updateView(v, 10, 1 / 60);
    expect(v.visualHeight).toBeGreaterThan(0);
    expect(v.visualHeight).toBeLessThan(10);
    for (let i = 0; i < 600; i++) updateView(v, 10, 1 / 60);
    expect(v.visualHeight).toBe(10);
  });
  it("差がごく小さくなったら実際の高さにそろえる", () => {
    const v = createViewState(9.995);
    updateView(v, 10, 0);
    expect(v.visualHeight).toBe(10);
  });
  it("経過時間を足していく", () => {
    const v = createViewState(0);
    updateView(v, 0, 0.25);
    updateView(v, 0, 0.5);
    expect(v.elapsedSec).toBeCloseTo(0.75);
  });
  it("急成長の演出は 1 秒で消え、10 件を超えない", () => {
    const v = createViewState(0);
    for (let i = 0; i < 15; i++) addCritEffect(v, 10);
    expect(v.effects).toHaveLength(10);
    updateView(v, 0, 1.01);
    expect(v.effects).toHaveLength(0);
  });
  it("10 件を超えたら古いものから消える", () => {
    const v = createViewState(0);
    for (let i = 1; i <= 11; i++) addCritEffect(v, i);
    expect(v.effects[0]).toEqual({ grown: 2, ageSec: 0 });
    expect(v.effects.at(-1)).toEqual({ grown: 11, ageSec: 0 });
  });
  it("時間がたった演出は年齢が進み、1 秒未満なら残る", () => {
    const v = createViewState(0);
    addCritEffect(v, 10);
    updateView(v, 0, 0.4);
    expect(v.effects).toEqual([{ grown: 10, ageSec: 0.4 }]);
  });
});

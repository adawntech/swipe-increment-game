import { describe, it, expect } from "vite-plus/test";
import { fixedRng } from "../../domain/random.ts";
import { createInitialState } from "../../domain/state.ts";
import { deserialize, serialize } from "./save.ts";

describe("save", () => {
  it("保存して読み込むと同じ状態に戻る", () => {
    const s = createInitialState(fixedRng(0));
    s.height = 123;
    s.coins = 45;
    s.items.sprinkler = 3;
    const loaded = deserialize(serialize(s, 1_000), fixedRng(0));
    expect(loaded).toEqual(s);
  });
  it("保存した時刻を savedAt に入れる", () => {
    expect(JSON.parse(serialize(createInitialState(), 1_000)).savedAt).toBe(1_000);
  });
  it("null・壊れた JSON・オブジェクトでないものは初期状態", () => {
    expect(deserialize(null, fixedRng(0)).height).toBe(0);
    expect(deserialize("{broken", fixedRng(0)).height).toBe(0);
    expect(deserialize("[1]", fixedRng(0)).height).toBe(0);
  });
  it("NaN のコインだけ初期値に戻し、ほかは残す", () => {
    const raw = JSON.stringify({ ...createInitialState(fixedRng(0)), height: 50, coins: "NaN" });
    const s = deserialize(raw, fixedRng(0));
    expect(s.coins).toBe(0);
    expect(s.height).toBe(50);
  });
  it("負の数の統計は初期値に戻す", () => {
    const base = createInitialState(fixedRng(0));
    const raw = JSON.stringify({ ...base, statistics: { totalSwipes: -1, totalWatchSeconds: 7 } });
    expect(deserialize(raw, fixedRng(0)).statistics).toEqual({
      totalSwipes: 0,
      totalWatchSeconds: 7,
    });
  });
  it("アイテムのキーが欠けていたら 0 で補う", () => {
    const base = createInitialState(fixedRng(0));
    const raw = JSON.stringify({ ...base, items: { sprinkler: 2 } });
    const s = deserialize(raw, fixedRng(0));
    expect(s.items.sprinkler).toBe(2);
    expect(s.items.critPower).toBe(0);
  });
  it("ミッションが足りなければ 3 件に補う", () => {
    const raw = JSON.stringify({ ...createInitialState(fixedRng(0)), missions: [] });
    expect(deserialize(raw, fixedRng(0)).missions).toHaveLength(3);
  });
  it("形の違うミッションや、種類の重なるミッションは捨てて補う", () => {
    const base = createInitialState(fixedRng(0));
    const [first] = base.missions;
    const raw = JSON.stringify({ ...base, missions: [first, { ...first, id: "x" }, { id: 1 }] });
    const s = deserialize(raw, fixedRng(0));
    expect(s.missions[0]).toEqual(first);
    expect(s.missions).toHaveLength(3);
    expect(new Set(s.missions.map((m) => m.kind)).size).toBe(3);
  });
  it("未来のバージョンは初期状態", () => {
    const raw = JSON.stringify({ ...createInitialState(fixedRng(0)), version: 999, height: 10 });
    expect(deserialize(raw, fixedRng(0)).height).toBe(0);
  });
});

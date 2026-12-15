import { describe, it, expect, vi, afterEach } from "vite-plus/test";
import { act, renderHook } from "@testing-library/react";
import { createStore } from "../../adapters/presenters/store.ts";
import { createInitialState } from "../../domain/state.ts";
import { DRIVER_TUNING } from "../driverTuning.ts";
import { useGameSnapshot } from "./useGameSnapshot.ts";

const refreshMs = DRIVER_TUNING.uiRefreshMs;

describe("useGameSnapshot", () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  it("最初は今の状態の snapshot を返す", () => {
    const store = createStore(createInitialState());
    store.getState().coins = 5;
    const { result } = renderHook(() => useGameSnapshot(store, refreshMs));
    expect(result.current.coins).toBe(5);
  });
  it("変更が知らされたら、次の更新間隔で snapshot を作り直す", () => {
    vi.useFakeTimers();
    const store = createStore(createInitialState());
    const { result } = renderHook(() => useGameSnapshot(store, refreshMs));
    store.getState().coins = 7;
    store.markChanged();
    expect(result.current.coins).toBe(0);
    act(() => {
      vi.advanceTimersByTime(refreshMs);
    });
    expect(result.current.coins).toBe(7);
  });
  it("変更が知らされなければ、同じ snapshot のまま", () => {
    vi.useFakeTimers();
    const store = createStore(createInitialState());
    const { result } = renderHook(() => useGameSnapshot(store, refreshMs));
    const first = result.current;
    act(() => {
      vi.advanceTimersByTime(refreshMs * 5);
    });
    expect(result.current).toBe(first);
  });
});

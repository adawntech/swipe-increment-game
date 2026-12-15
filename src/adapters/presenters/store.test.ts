import { describe, it, expect } from "vite-plus/test";
import { createInitialState } from "../../domain/state.ts";
import { createStore } from "./store.ts";

describe("store", () => {
  it("markChanged で version が増える", () => {
    const st = createStore(createInitialState());
    const v = st.getVersion();
    st.markChanged();
    expect(st.getVersion()).toBe(v + 1);
  });
  it("渡した状態をそのまま持つ", () => {
    const s = createInitialState();
    expect(createStore(s).getState()).toBe(s);
  });
});

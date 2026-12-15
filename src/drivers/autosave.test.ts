import { describe, it, expect, vi, afterEach } from "vite-plus/test";
import { startAutosave } from "./autosave.ts";

function setUp() {
  const save = vi.fn();
  const doc = Object.assign(new EventTarget(), {
    visibilityState: "visible" as DocumentVisibilityState,
  });
  const win = new EventTarget();
  const stop = startAutosave({ save, documentEvents: doc, windowEvents: win, intervalMs: 10_000 });
  return { save, doc, win, stop };
}

describe("autosave", () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  it("10 秒ごと・hidden になったとき・pagehide のときに保存する", () => {
    vi.useFakeTimers();
    const { save, doc, win, stop } = setUp();
    vi.advanceTimersByTime(10_000);
    expect(save).toHaveBeenCalledTimes(1);
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(save).toHaveBeenCalledTimes(2);
    win.dispatchEvent(new Event("pagehide"));
    expect(save).toHaveBeenCalledTimes(3);
    stop();
    vi.advanceTimersByTime(30_000);
    expect(save).toHaveBeenCalledTimes(3);
  });
  it("visible に戻ったときは保存しない", () => {
    const { save, doc, stop } = setUp();
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(save).not.toHaveBeenCalled();
    stop();
  });
  it("止めたあとはイベントが来ても保存しない", () => {
    const { save, doc, win, stop } = setUp();
    stop();
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    win.dispatchEvent(new Event("pagehide"));
    expect(save).not.toHaveBeenCalled();
  });
});

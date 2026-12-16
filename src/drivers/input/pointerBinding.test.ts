import { describe, it, expect, vi } from "vite-plus/test";
import { bindSwipe } from "./pointerBinding.ts";

interface PointerInit {
  pointerId?: number;
  button?: number;
  x?: number;
  y: number;
  t: number;
}

// jsdom には PointerEvent と setPointerCapture がないので、必要な項目だけを持つイベントで代用する
function pointer(type: string, init: PointerInit): Event {
  const event = new Event(type, { cancelable: true });
  Object.defineProperties(event, {
    pointerId: { value: init.pointerId ?? 1 },
    button: { value: init.button ?? 0 },
    clientX: { value: init.x ?? 0 },
    clientY: { value: init.y },
    timeStamp: { value: init.t },
  });
  return event;
}

function setUp() {
  const element = document.createElement("canvas");
  const setPointerCapture = vi.fn();
  Object.assign(element, { setPointerCapture });
  const onSwipe = vi.fn();
  const unbind = bindSwipe(element, onSwipe);
  return { element, onSwipe, unbind, setPointerCapture };
}

describe("bindSwipe", () => {
  it("下に払うと onSwipe が呼ばれ、押した指を追いかける", () => {
    const { element, onSwipe, setPointerCapture } = setUp();
    element.dispatchEvent(pointer("pointerdown", { y: 20, t: 0 }));
    element.dispatchEvent(pointer("pointerup", { y: 100, t: 100 }));
    expect(onSwipe).toHaveBeenCalledTimes(1);
    expect(setPointerCapture).toHaveBeenCalledWith(1);
  });
  it("上に払っても呼ばれない", () => {
    const { element, onSwipe } = setUp();
    element.dispatchEvent(pointer("pointerdown", { y: 100, t: 0 }));
    element.dispatchEvent(pointer("pointerup", { y: 20, t: 100 }));
    expect(onSwipe).not.toHaveBeenCalled();
  });
  it("左ボタン以外は受け付けない", () => {
    const { element, onSwipe } = setUp();
    element.dispatchEvent(pointer("pointerdown", { button: 2, y: 20, t: 0 }));
    element.dispatchEvent(pointer("pointerup", { button: 2, y: 100, t: 100 }));
    expect(onSwipe).not.toHaveBeenCalled();
  });
  it("2 本目の指は無視し、2 回数えない", () => {
    const { element, onSwipe } = setUp();
    element.dispatchEvent(pointer("pointerdown", { pointerId: 1, y: 20, t: 0 }));
    element.dispatchEvent(pointer("pointerdown", { pointerId: 2, y: 20, t: 0 }));
    element.dispatchEvent(pointer("pointerup", { pointerId: 2, y: 100, t: 100 }));
    element.dispatchEvent(pointer("pointerup", { pointerId: 1, y: 100, t: 100 }));
    expect(onSwipe).toHaveBeenCalledTimes(1);
  });
  it("pointercancel のあとは離しても呼ばれない", () => {
    const { element, onSwipe } = setUp();
    element.dispatchEvent(pointer("pointerdown", { y: 20, t: 0 }));
    element.dispatchEvent(pointer("pointercancel", { y: 50, t: 50 }));
    element.dispatchEvent(pointer("pointerup", { y: 100, t: 100 }));
    expect(onSwipe).not.toHaveBeenCalled();
  });
  it("長押しメニューを出さない", () => {
    const { element } = setUp();
    const event = new Event("contextmenu", { cancelable: true });
    element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
  it("解除したあとは呼ばれない", () => {
    const { element, onSwipe, unbind } = setUp();
    unbind();
    element.dispatchEvent(pointer("pointerdown", { y: 20, t: 0 }));
    element.dispatchEvent(pointer("pointerup", { y: 100, t: 100 }));
    expect(onSwipe).not.toHaveBeenCalled();
  });
});

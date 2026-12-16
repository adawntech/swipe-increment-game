// Pointer Events を受け取り、下スワイプなら onSwipe を呼ぶ（design.md 6.2）
import { isDownSwipe, type PointerSample } from "../../adapters/input/swipeDetector.ts";

const LEFT_BUTTON = 0;

function toSample(event: PointerEvent): PointerSample {
  return { leftPx: event.clientX, topPx: event.clientY, timeMs: event.timeStamp };
}

/** 同時に扱うのは 1 本の指だけ。戻り値は解除関数 */
export function bindSwipe(element: HTMLElement, onSwipe: () => void): () => void {
  let tracking: { pointerId: number; start: PointerSample } | undefined;

  const handleDown = (event: PointerEvent) => {
    if (event.button !== LEFT_BUTTON || tracking !== undefined) {
      return;
    }
    tracking = { pointerId: event.pointerId, start: toSample(event) };
    // 指が要素の外に出てから離しても pointerup を受け取れるようにする
    element.setPointerCapture(event.pointerId);
  };
  const handleUp = (event: PointerEvent) => {
    if (tracking?.pointerId !== event.pointerId) {
      return;
    }
    const { start } = tracking;
    tracking = undefined;
    if (isDownSwipe(start, toSample(event))) {
      onSwipe();
    }
  };
  const handleCancel = (event: PointerEvent) => {
    if (tracking?.pointerId === event.pointerId) {
      tracking = undefined;
    }
  };
  const preventMenu = (event: Event) => event.preventDefault();

  element.addEventListener("pointerdown", handleDown);
  element.addEventListener("pointerup", handleUp);
  element.addEventListener("pointercancel", handleCancel);
  element.addEventListener("contextmenu", preventMenu);
  return () => {
    element.removeEventListener("pointerdown", handleDown);
    element.removeEventListener("pointerup", handleUp);
    element.removeEventListener("pointercancel", handleCancel);
    element.removeEventListener("contextmenu", preventMenu);
  };
}

import { describe, it, expect, vi } from "vite-plus/test";
import { createRenderer } from "./renderer.ts";

function fakeCanvas() {
  const ctx = { drawImage: vi.fn(), imageSmoothingEnabled: true };
  const canvas = { width: 0, height: 0, getContext: vi.fn(() => ctx) };
  return { canvas, ctx, element: canvas as unknown as HTMLCanvasElement };
}

function setup() {
  const display = fakeCanvas();
  const work = fakeCanvas();
  const renderer = createRenderer(display.element, work.element);
  return { display, work, renderer };
}

describe("createRenderer", () => {
  it("作業用キャンバスはドット数、表示用は物理ピクセル数にそろえる", () => {
    const { display, work, renderer } = setup();
    const layout = renderer.resize({ cssWidth: 390, cssHeight: 844, dpr: 3 });
    expect(layout).toEqual({ scale: 7, widthDots: 168, heightDots: 362 });
    expect([work.canvas.width, work.canvas.height]).toEqual([168, 362]);
    expect([display.canvas.width, display.canvas.height]).toEqual([1170, 2532]);
  });
  it("beginFrame は作業用キャンバスに描く道具を返す", () => {
    const { work, renderer } = setup();
    renderer.resize({ cssWidth: 100, cssHeight: 100, dpr: 1 });
    expect(renderer.beginFrame()).toBe(work.ctx);
  });
  it("endFrame はにじませずに整数倍で表示用に写す", () => {
    const { display, work, renderer } = setup();
    renderer.resize({ cssWidth: 390, cssHeight: 844, dpr: 3 });
    renderer.beginFrame();
    renderer.endFrame();
    expect(display.ctx.imageSmoothingEnabled).toBe(false);
    expect(display.ctx.drawImage).toHaveBeenCalledWith(work.canvas, 0, 0, 168 * 7, 362 * 7);
  });
  it("2D で描けないキャンバスならエラーにする", () => {
    const display = fakeCanvas();
    display.canvas.getContext = vi.fn(() => null as never);
    expect(() => createRenderer(display.element, fakeCanvas().element)).toThrow();
  });
});

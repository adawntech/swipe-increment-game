// 作業用キャンバスにドット絵を描き、表示用 Canvas に整数倍で写す（design.md 7.0、ADR-0007）
import {
  computePixelLayout,
  type PixelLayout,
  type ViewportSize,
} from "../../adapters/scene/pixelCanvas.ts";

export interface Renderer {
  resize(viewport: ViewportSize): PixelLayout;
  beginFrame(): CanvasRenderingContext2D;
  endFrame(): void;
}

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (context === null) {
    throw new Error("Canvas 2D is not available");
  }
  return context;
}

/** 表示用は画面の物理ピクセル数にそろえ、写したときに画面からはみ出た分は切り捨てる */
export function createRenderer(
  displayCanvas: HTMLCanvasElement,
  workCanvas: HTMLCanvasElement = document.createElement("canvas"),
): Renderer {
  const displayContext = context2d(displayCanvas);
  const workContext = context2d(workCanvas);
  let layout = computePixelLayout({ cssWidth: 1, cssHeight: 1, dpr: 1 });
  return {
    resize(viewport) {
      layout = computePixelLayout(viewport);
      workCanvas.width = layout.widthDots;
      workCanvas.height = layout.heightDots;
      displayCanvas.width = Math.round(viewport.cssWidth * viewport.dpr);
      displayCanvas.height = Math.round(viewport.cssHeight * viewport.dpr);
      return layout;
    },
    beginFrame() {
      return workContext;
    },
    endFrame() {
      displayContext.imageSmoothingEnabled = false;
      displayContext.drawImage(
        workCanvas,
        0,
        0,
        layout.widthDots * layout.scale,
        layout.heightDots * layout.scale,
      );
    },
  };
}

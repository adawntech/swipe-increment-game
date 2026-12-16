// 画面の部品を並べる。T-pixel の時点では、ドット絵の表示を実機で確かめるための仮の画面だけを出す
import { useEffect, useRef, useState } from "react";
import type { PixelLayout } from "../../adapters/scene/pixelCanvas.ts";
import { bindSwipe } from "../input/pointerBinding.ts";
import { PALETTE } from "../render/palette.ts";
import { createRenderer } from "../render/renderer.ts";
import {
  SPRITE_DEFINITIONS,
  loadSprites,
  type SpriteAtlas,
  type SpriteId,
} from "../render/sprites.ts";

/** パレットの色の帯、1 ドットおきの縞（にじみの確認用）、仮スプライトを描く */
function drawPixelCheck(
  ctx: CanvasRenderingContext2D,
  layout: PixelLayout,
  sprites: SpriteAtlas,
  elapsedSec: number,
) {
  const bandWidthDots = Math.ceil(layout.widthDots / PALETTE.length);
  PALETTE.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.fillRect(index * bandWidthDots, 0, bandWidthDots, layout.heightDots);
  });
  ctx.fillStyle = "#181425";
  for (let leftDots = 0; leftDots < layout.widthDots; leftDots += 2)
    ctx.fillRect(leftDots, 8, 1, 8);
  let leftDots = 4;
  for (const spriteId of Object.keys(SPRITE_DEFINITIONS) as SpriteId[]) {
    const { frameWidthDots, framesPerSecond } = SPRITE_DEFINITIONS[spriteId];
    const frameIndex = Math.floor(elapsedSec * framesPerSecond);
    sprites.draw(ctx, { spriteId, frameIndex, leftDots, topDots: layout.heightDots - 40 });
    leftDots += frameWidthDots + 4;
  }
}

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [swipeCount, setSwipeCount] = useState(0);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const renderer = createRenderer(canvas);
    const measure = () =>
      renderer.resize({
        cssWidth: canvas.clientWidth,
        cssHeight: canvas.clientHeight,
        dpr: window.devicePixelRatio,
      });
    let layout = measure();
    const onResize = () => (layout = measure());
    window.addEventListener("resize", onResize);
    let frameRequest = 0;
    let stopped = false;
    void loadSprites().then((sprites) => {
      if (stopped) {
        return;
      }
      const frame = (timeMs: number) => {
        drawPixelCheck(renderer.beginFrame(), layout, sprites, timeMs / 1000);
        renderer.endFrame();
        frameRequest = requestAnimationFrame(frame);
      };
      frameRequest = requestAnimationFrame(frame);
    });
    const unbindSwipe = bindSwipe(canvas, () => setSwipeCount((count) => count + 1));
    return () => {
      stopped = true;
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frameRequest);
      unbindSwipe();
    };
  }, []);
  return (
    <>
      <canvas ref={canvasRef} className="game-canvas" />
      <p className="swipe-count">スワイプ {swipeCount} 回</p>
    </>
  );
}

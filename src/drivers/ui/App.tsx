// 画面の部品を並べる。T-input の時点では、スワイプを実機で確かめるための仮の画面（全画面の Canvas と回数）だけを出す
import { useEffect, useRef, useState } from "react";
import { bindSwipe } from "../input/pointerBinding.ts";

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [swipeCount, setSwipeCount] = useState(0);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    return bindSwipe(canvas, () => setSwipeCount((count) => count + 1));
  }, []);
  return (
    <>
      <canvas ref={canvasRef} className="game-canvas" />
      <p className="swipe-count">スワイプ {swipeCount} 回</p>
    </>
  );
}

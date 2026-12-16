// ドット絵を描く作業用キャンバスの大きさと拡大倍率（design.md 7.0、ADR-0007）
import { PRESENTATION_TUNING } from "../presentationTuning.ts";

/** 画面の大きさ（CSS ピクセル）と、CSS ピクセル 1 つあたりの物理ピクセル数 */
export interface ViewportSize {
  cssWidth: number;
  cssHeight: number;
  dpr: number;
}

/** 作業用キャンバスの大きさ（ドット）と、表示するときの拡大倍率（整数） */
export interface PixelLayout {
  scale: number;
  widthDots: number;
  heightDots: number;
}

/** 倍率を整数にしてにじみを防ぎ、割り切れない分は作業用キャンバスを広げて黒い帯を出さない */
export function computePixelLayout(
  viewport: ViewportSize,
  baseHeightDots: number = PRESENTATION_TUNING.baseHeightDots,
): PixelLayout {
  const physicalWidth = Math.round(viewport.cssWidth * viewport.dpr);
  const physicalHeight = Math.round(viewport.cssHeight * viewport.dpr);
  const scale = Math.max(1, Math.floor(physicalHeight / baseHeightDots));
  return {
    scale,
    widthDots: Math.ceil(physicalWidth / scale),
    heightDots: Math.ceil(physicalHeight / scale),
  };
}

/** 作業用キャンバスのドット座標 → CSS ピクセル。DOM の表示を場面の位置に合わせるのに使う */
export function dotToCssPx(dots: number, layout: PixelLayout, dpr: number): number {
  return (dots * layout.scale) / dpr;
}

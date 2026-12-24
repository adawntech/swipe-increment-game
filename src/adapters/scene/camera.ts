// どこを画面に映すか。根元は常に画面下部に映し、先端が上から 1/3 を超えたら先端を固定する（design.md 7.2）
import { PRESENTATION_TUNING } from "../presentationTuning.ts";
import { stemHorizontalOffsetDots } from "./plantShape.ts";

/**
 * single：根元から先端までをそのまま描く。
 * split：画面下部の根元の領域と、先端を固定した上の領域を分けて描く
 */
export interface Camera {
  mode: "single" | "split";
  rootRegionHeightDots: number;
  tipScreenTopDots: number;
  tipWorldDots: number;
}

export function computeCamera(tipWorldDots: number, canvasHeightDots: number): Camera {
  const { rootRegionRatio, tipFixedRatio } = PRESENTATION_TUNING.camera;
  const rootRegionHeightDots = Math.round(canvasHeightDots * rootRegionRatio);
  const groundTopDots = canvasHeightDots - rootRegionHeightDots;
  const unclampedTipTopDots = groundTopDots - tipWorldDots;
  const fixedTipTopDots = canvasHeightDots * tipFixedRatio;
  if (unclampedTipTopDots >= fixedTipTopDots) {
    return {
      mode: "single",
      rootRegionHeightDots,
      tipScreenTopDots: Math.round(unclampedTipTopDots),
      tipWorldDots,
    };
  }
  return {
    mode: "split",
    rootRegionHeightDots,
    tipScreenTopDots: Math.round(fixedTipTopDots),
    tipWorldDots,
  };
}

/** 先端の作業用キャンバス上の位置。先端の高さ表示を置く基準にする */
export function tipDotPosition(
  camera: Camera,
  canvasWidthDots: number,
): { leftDots: number; topDots: number } {
  const stemCenterLeftDots = Math.floor(canvasWidthDots / 2);
  return {
    leftDots: stemCenterLeftDots + stemHorizontalOffsetDots(Math.floor(camera.tipWorldDots)),
    topDots: camera.tipScreenTopDots,
  };
}

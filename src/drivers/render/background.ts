// 背景。パレットの色の帯に、青空なら雲、宇宙なら星を重ねる（design.md 7.4）
import {
  particlePosition,
  scrolledDots,
  starCountAt,
} from "../../adapters/scene/backgroundParticles.ts";
import type { Camera } from "../../adapters/scene/camera.ts";
import type { PixelLayout } from "../../adapters/scene/pixelCanvas.ts";
import { backgroundBlend } from "../../adapters/scene/worldScale.ts";
import { PRESENTATION_TUNING } from "../../adapters/presentationTuning.ts";
import type { StageId } from "../../domain/stages.ts";
import { DRIVER_TUNING } from "../driverTuning.ts";
import { COLORS, type PaletteColor } from "./palette.ts";

export interface BackgroundFrame {
  layout: PixelLayout;
  camera: Camera;
  height: number;
  elapsedSec: number;
}

/** 上から順に並べる。stage3 は内容が決まるまでの仮の色 */
const BAND_COLORS: Record<StageId, readonly PaletteColor[]> = {
  sky: [COLORS.skyTop, COLORS.skyUpper, COLORS.skyLower, COLORS.skyBottom],
  space: [COLORS.spaceTop, COLORS.spaceUpper, COLORS.spaceLower, COLORS.spaceBottom],
  stage3: ["#181425", "#3e2731", "#68386c", "#b55088"],
};

/** 雲の形。上の段ほど短くして丸く見せる */
const CLOUD_ROWS = [
  { leftDots: 7, widthDots: 9 },
  { leftDots: 3, widthDots: 17 },
  { leftDots: 0, widthDots: 24 },
];
const CLOUD_WIDTH_DOTS = 24;
const CLOUD_ROW_HEIGHT_DOTS = 3;

function drawBands(ctx: CanvasRenderingContext2D, stage: StageId, layout: PixelLayout): void {
  const colors = BAND_COLORS[stage];
  colors.forEach((color, index) => {
    const topDots = Math.round((layout.heightDots * index) / colors.length);
    const bottomDots = Math.round((layout.heightDots * (index + 1)) / colors.length);
    ctx.fillStyle = color;
    ctx.fillRect(0, topDots, layout.widthDots, bottomDots - topDots);
  });
}

function drawClouds(ctx: CanvasRenderingContext2D, frame: BackgroundFrame): void {
  const { layout, camera, elapsedSec } = frame;
  const { cloudCount, cloudDriftDotsPerSec, cloudScrollRatio } = PRESENTATION_TUNING.background;
  const field = {
    canvasWidthDots: layout.widthDots,
    canvasHeightDots: layout.heightDots,
    particleWidthDots: CLOUD_WIDTH_DOTS,
    particleHeightDots: CLOUD_ROWS.length * CLOUD_ROW_HEIGHT_DOTS,
    driftDots: elapsedSec * cloudDriftDotsPerSec,
    scrollDots: scrolledDots(camera, layout.heightDots) * cloudScrollRatio,
  };
  ctx.fillStyle = COLORS.cloud;
  for (let index = 0; index < cloudCount; index++) {
    const { leftDots, topDots } = particlePosition(index, field);
    CLOUD_ROWS.forEach((row, rowIndex) => {
      const rowTopDots = topDots + rowIndex * CLOUD_ROW_HEIGHT_DOTS;
      ctx.fillRect(leftDots + row.leftDots, rowTopDots, row.widthDots, CLOUD_ROW_HEIGHT_DOTS);
    });
  }
}

function drawStars(ctx: CanvasRenderingContext2D, frame: BackgroundFrame): void {
  const { layout, camera, height } = frame;
  const field = {
    canvasWidthDots: layout.widthDots,
    canvasHeightDots: layout.heightDots,
    particleWidthDots: 1,
    particleHeightDots: 1,
    driftDots: 0,
    scrollDots:
      scrolledDots(camera, layout.heightDots) * PRESENTATION_TUNING.background.starScrollRatio,
  };
  ctx.fillStyle = COLORS.star;
  const starCount = starCountAt(height, DRIVER_TUNING.scene.maxBackgroundParticles);
  for (let index = 0; index < starCount; index++) {
    const { leftDots, topDots } = particlePosition(index, field);
    ctx.fillRect(leftDots, topDots, 1, 1);
  }
}

function drawStage(ctx: CanvasRenderingContext2D, stage: StageId, frame: BackgroundFrame): void {
  drawBands(ctx, stage, frame.layout);
  if (stage === "sky") {
    drawClouds(ctx, frame);
  } else if (stage === "space") {
    drawStars(ctx, frame);
  }
}

/** ステージの境目では、次のステージの背景を高さに応じた濃さで上から重ねる */
export function drawBackground(ctx: CanvasRenderingContext2D, frame: BackgroundFrame): void {
  const { from, to, progress } = backgroundBlend(frame.height);
  drawStage(ctx, from, frame);
  if (from !== to) {
    ctx.globalAlpha = progress;
    drawStage(ctx, to, frame);
    ctx.globalAlpha = 1;
  }
}

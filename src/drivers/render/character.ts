// 植木鉢と、水をあげ続けるキャラ（design.md 7.4）
import type { Camera } from "../../adapters/scene/camera.ts";
import type { PixelLayout } from "../../adapters/scene/pixelCanvas.ts";
import {
  rootScenePositions,
  waterDropPosition,
  type WaterPath,
} from "../../adapters/scene/rootScene.ts";
import { DRIVER_TUNING } from "../driverTuning.ts";
import { COLORS } from "./palette.ts";
import { SPRITE_DEFINITIONS, type SpriteAtlas } from "./sprites.ts";

export interface RootSceneFrame {
  layout: PixelLayout;
  camera: Camera;
  sprites: SpriteAtlas;
  elapsedSec: number;
}

function drawWater(ctx: CanvasRenderingContext2D, path: WaterPath, elapsedSec: number): void {
  const dropCount = DRIVER_TUNING.scene.maxWaterDrops;
  ctx.fillStyle = COLORS.water;
  for (let index = 0; index < dropCount; index++) {
    const { leftDots, topDots } = waterDropPosition({ index, dropCount, elapsedSec }, path);
    ctx.fillRect(leftDots, topDots, 1, 1);
  }
}

export function drawRootScene(ctx: CanvasRenderingContext2D, frame: RootSceneFrame): void {
  const { layout, camera, sprites, elapsedSec } = frame;
  const { pot, character, waterPath } = rootScenePositions(camera, layout, {
    potWidthDots: SPRITE_DEFINITIONS.pot.frameWidthDots,
    characterWidthDots: SPRITE_DEFINITIONS.character.frameWidthDots,
  });
  const frameIndex = Math.floor(elapsedSec * SPRITE_DEFINITIONS.character.framesPerSecond);
  sprites.draw(ctx, { spriteId: "pot", frameIndex: 0, ...pot });
  sprites.draw(ctx, { spriteId: "character", frameIndex, ...character });
  drawWater(ctx, waterPath, elapsedSec);
}

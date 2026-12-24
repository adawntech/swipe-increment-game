// 茎・葉・花を、画面に見えている範囲だけ描く（design.md 7.3）
import type { Camera } from "../../adapters/scene/camera.ts";
import type { PixelLayout } from "../../adapters/scene/pixelCanvas.ts";
import { flowerAt, leafAt } from "../../adapters/scene/plantShape.ts";
import {
  decorationPosition,
  stemRowsOnScreen,
  type StemRow,
} from "../../adapters/scene/stemRows.ts";
import { COLORS } from "./palette.ts";
import { SPRITE_DEFINITIONS, type SpriteAtlas } from "./sprites.ts";

export interface PlantFrame {
  layout: PixelLayout;
  camera: Camera;
  sprites: SpriteAtlas;
}

function drawStemRow(ctx: CanvasRenderingContext2D, row: StemRow): void {
  ctx.fillStyle = COLORS.stemLight;
  ctx.fillRect(row.leftDots, row.topDots, row.widthDots - 1, 1);
  ctx.fillStyle = COLORS.stemDark;
  ctx.fillRect(row.leftDots + row.widthDots - 1, row.topDots, 1, 1);
}

function drawDecoration(
  ctx: CanvasRenderingContext2D,
  sprites: SpriteAtlas,
  row: StemRow,
  spriteId: "leaf" | "flower",
): void {
  const decoration = spriteId === "leaf" ? leafAt(row.worldDot) : flowerAt(row.worldDot);
  if (decoration === null) {
    return;
  }
  const { frameWidthDots, frameHeightDots, frameCount } = SPRITE_DEFINITIONS[spriteId];
  sprites.draw(ctx, {
    spriteId,
    // SpriteAtlas はコマ数を超えると最初に戻るので、最後のコマで止める
    frameIndex: Math.min(decoration.variant, frameCount - 1),
    ...decorationPosition(row, decoration.side, {
      widthDots: frameWidthDots,
      heightDots: frameHeightDots,
    }),
  });
}

/** 花が葉に隠れないよう、茎・葉・花の順に重ねる */
export function drawPlant(ctx: CanvasRenderingContext2D, frame: PlantFrame): void {
  const rows = stemRowsOnScreen(frame.camera, frame.layout);
  for (const row of rows) drawStemRow(ctx, row);
  for (const row of rows) drawDecoration(ctx, frame.sprites, row, "leaf");
  for (const row of rows) drawDecoration(ctx, frame.sprites, row, "flower");
}

// 素材画像の読み込みと、どの画像のどこにどのコマがあるかの定義（design.md 7.6）
// 画像は横 1 列に並べたスプライトシート。読み込めない画像は仮の色の四角で描く
import type { ItemId } from "../../domain/state.ts";
import type { PaletteColor } from "./palette.ts";

export type SpriteId = "character" | "pot" | "leaf" | "flower" | `icon-${ItemId}`;

export interface SpriteDefinition {
  imagePath: string;
  frameWidthDots: number;
  frameHeightDots: number;
  frameCount: number;
  framesPerSecond: number;
  fallbackColor: string;
}

export interface SpritePlacement {
  spriteId: SpriteId;
  frameIndex: number;
  leftDots: number;
  topDots: number;
}

export interface SpriteAtlas {
  draw(ctx: CanvasRenderingContext2D, placement: SpritePlacement): void;
}

export type ImageLoader = (imagePath: string) => Promise<CanvasImageSource>;

function still(
  name: string,
  widthDots: number,
  heightDots: number,
  fallbackColor: PaletteColor,
): SpriteDefinition {
  return {
    imagePath: `/assets/${name}.png`,
    frameWidthDots: widthDots,
    frameHeightDots: heightDots,
    frameCount: 1,
    framesPerSecond: 0,
    fallbackColor,
  };
}

const ICON_COLOR: PaletteColor = "#c0cbdc";

export const SPRITE_DEFINITIONS: Record<SpriteId, SpriteDefinition> = {
  character: { ...still("character", 24, 24, "#e4a672"), frameCount: 4, framesPerSecond: 6 },
  pot: still("pot", 32, 24, "#b86f50"),
  leaf: still("leaf", 16, 16, "#63c74d"),
  flower: still("flower", 16, 16, "#feae34"),
  "icon-swipeFertilizer": still("icon-swipeFertilizer", 16, 16, ICON_COLOR),
  "icon-sprinkler": still("icon-sprinkler", 16, 16, ICON_COLOR),
  "icon-sprinklerFertilizer": still("icon-sprinklerFertilizer", 16, 16, ICON_COLOR),
  "icon-critChance": still("icon-critChance", 16, 16, ICON_COLOR),
  "icon-critPower": still("icon-critPower", 16, 16, ICON_COLOR),
};

function loadImageElement(imagePath: string): Promise<CanvasImageSource> {
  const image = new Image();
  image.src = imagePath;
  return image.decode().then(() => image);
}

export async function loadSprites(
  definitions: Record<SpriteId, SpriteDefinition> = SPRITE_DEFINITIONS,
  loadImage: ImageLoader = loadImageElement,
): Promise<SpriteAtlas> {
  const spriteIds = Object.keys(definitions) as SpriteId[];
  const results = await Promise.allSettled(
    spriteIds.map((spriteId) => loadImage(definitions[spriteId].imagePath)),
  );
  const images = new Map<SpriteId, CanvasImageSource>();
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      images.set(spriteIds[index], result.value);
    }
  });
  return {
    draw(ctx, { spriteId, frameIndex, leftDots, topDots }) {
      const {
        frameWidthDots: width,
        frameHeightDots: height,
        frameCount,
        fallbackColor,
      } = definitions[spriteId];
      const image = images.get(spriteId);
      if (image === undefined) {
        ctx.fillStyle = fallbackColor;
        ctx.fillRect(leftDots, topDots, width, height);
        return;
      }
      const sourceLeft = (frameIndex % frameCount) * width;
      ctx.drawImage(image, sourceLeft, 0, width, height, leftDots, topDots, width, height);
    },
  };
}

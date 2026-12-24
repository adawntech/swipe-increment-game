// ゲーム全体で使う 32 色と、用途ごとの色の名前（design.md 7.6）
// Endesga 32（ENDESGA 作、https://lospec.com/palette-list/endesga-32）。並びは public/assets/palette.hex と同じ
export const PALETTE = [
  "#be4a2f",
  "#d77643",
  "#ead4aa",
  "#e4a672",
  "#b86f50",
  "#733e39",
  "#3e2731",
  "#a22633",
  "#e43b44",
  "#f77622",
  "#feae34",
  "#fee761",
  "#63c74d",
  "#3e8948",
  "#265c42",
  "#193c3e",
  "#124e89",
  "#0099db",
  "#2ce8f5",
  "#ffffff",
  "#c0cbdc",
  "#8b9bb4",
  "#5a6988",
  "#3a4466",
  "#262b44",
  "#181425",
  "#ff0044",
  "#68386c",
  "#b55088",
  "#f6757a",
  "#e8b796",
  "#c28569",
] as const;

export type PaletteColor = (typeof PALETTE)[number];

/** 用途ごとの色。パレットにない色は型でも弾く */
export const COLORS = {
  skyTop: "#0099db",
  skyBottom: "#2ce8f5",
  spaceTop: "#181425",
  spaceBottom: "#262b44",
  cloud: "#ffffff",
  star: "#c0cbdc",
  stemLight: "#63c74d",
  stemDark: "#3e8948",
  water: "#124e89",
  text: "#ffffff",
  textShadow: "#181425",
} as const satisfies Record<string, PaletteColor>;

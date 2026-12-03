// 層の依存の向き（外側 → 内側だけ）を確かめる。development.md 1.3
import { describe, it, expect } from "vite-plus/test";

const LAYERS = ["domain", "usecases", "adapters", "drivers"] as const;
type Layer = (typeof LAYERS)[number];

// 各層が import してよい層（外側 → 内側だけ）
const ALLOWED_IMPORTS: Record<Layer, readonly Layer[]> = {
  domain: ["domain"],
  usecases: ["domain", "usecases"],
  adapters: ["domain", "usecases", "adapters"],
  drivers: LAYERS,
};

// テストとテスト用の設定は、確かめる対象を外から import するので対象外にする
const SOURCES = import.meta.glob<string>(
  ["./**/*.{ts,tsx}", "!./**/*.test.{ts,tsx}", "!./test/**"],
  { query: "?raw", import: "default", eager: true },
);

// "domain/state.ts" → "domain"。4 つの層のどれでもない場所（main.tsx など）はドライバー層とみなす
function layerOf(pathFromSrc: string): Layer {
  const topDirectory = pathFromSrc.split("/")[0];
  return LAYERS.find((layer) => layer === topDirectory) ?? "drivers";
}

function importedModulesOf(code: string): string[] {
  return [...code.matchAll(/(?:from|import)\s+["']([^"']+)["']/g)].map((match) => match[1]);
}

function resolveFromSrc(fromFile: string, specifier: string): string {
  return new URL(specifier, `file:///src/${fromFile}`).pathname.replace("/src/", "");
}

function isAllowedImport(fromLayer: Layer, specifier: string, fromFile: string): boolean {
  const isPackage = !specifier.startsWith(".");
  if (isPackage) {
    return fromLayer === "drivers";
  }
  return ALLOWED_IMPORTS[fromLayer].includes(layerOf(resolveFromSrc(fromFile, specifier)));
}

describe("層の依存の向き", () => {
  it("確かめる対象のファイルが見つかる", () => {
    expect(Object.keys(SOURCES)).toContain("./main.tsx");
  });

  for (const [globPath, code] of Object.entries(SOURCES)) {
    const file = globPath.replace("./", "");
    const layer = layerOf(file);
    it(`${file}（${layer}）は許された層だけを import する`, () => {
      for (const specifier of importedModulesOf(code)) {
        expect(
          isAllowedImport(layer, specifier, file),
          `${file} が ${specifier} を import している`,
        ).toBe(true);
      }
    });
  }
});

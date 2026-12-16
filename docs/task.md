# task.md — スワイプ放置ゲーム（仮称）実装計画

> **AI エージェント向け：** このタスク分解は superpowers:subagent-driven-development（推奨）または superpowers:executing-plans で、上から順に 1 タスクずつ実装する。各手順はチェックボックス（`- [ ]`）で進み具合を記録する。

**Goal：** 下スワイプで植物を伸ばし、コインでアップグレードを買い、スプリンクラーで自動でも伸びる放置ゲームの MVP を、PC・スマホ両対応の静的 Web アプリとして公開する。

**Architecture：** クリーンアーキテクチャの 4 つの層に分ける（design.md 3 章、development.md 1 章）。ゲームのルールはエンティティ層（`src/domain`）、操作はユースケース層（`src/usecases`）に置き、ブラウザの API を使わない TypeScript にして Vitest でテストする。表示用の値・保存データ・スワイプ判定・場面の座標への変換はアダプター層（`src/adapters`）に置く。React・Canvas・Pointer Events・localStorage を直接使うコードはドライバー層（`src/drivers`）に閉じ込める。場面は縦約 320 ドットの作業用キャンバスにドット絵で描いて整数倍に拡大し、数値・ショップ・ミッションは React で上に重ねる。ビルドした静的ファイルを Cloudflare Workers で配信する。

**Tech Stack：** Node.js 26 系、pnpm、TypeScript 7 系（strict）、Vite+（Vite・Vitest・Oxlint・Oxfmt）、React 19 系、Canvas 2D、@testing-library/react、@testing-library/jest-dom、jsdom、GitHub Actions、Cloudflare Workers（静的ファイルの配信・Workers Builds）

**Spec：** `docs/spec.md`（要件）、`docs/design.md`（設計）、`docs/development.md`（開発の進め方）。実装する人は 3 つとも読むこと。設計判断の理由を知りたいときは `docs/adr/` を読む。特に CI/CD とセキュリティは design.md 11・12 章に従う。

**タスクの進め方：** T-setup の最初の push を除き、どのタスクも次の流れで main に入れる（design.md 11.1、development.md 5 章）。

- `<種類>/<タスクID>-<内容>` のブランチを切る（例：`feat/t-input-detector`）
- テスト → 実装 → コミットを繰り返す
- PR を出す（PR テンプレートの「関連するタスク・要件 ID・確認したこと」と、開発の進め方のチェック欄を埋める）
- CI（`ci`・`dependency-review`・`pr-size`）が緑になり、PR に貼られたプレビュー URL で実機確認ができたら merge commit でマージする

**PR の大きさ：** 1 つの PR の変更行数は、自動で生成されるファイルを除いて最大 200 行（理想は 100 行以内）。テストのコードも数える。各タスクの手順は「1 つの PR に収まる場合」の流れで書いてある。収まらないタスクは、テストと実装がそろって CI が通る単位で複数の PR に分け、手順の最後の「コミットし、PR を出してマージする」をそれぞれの PR で行う。分け方の例は、大きくなりやすいタスクに「PR の分け方（例）」として書いてある。AI エージェントは 1 回の依頼で PR を 1 つだけ出し、コミットと PR に署名を付けない（development.md 5.3）。

**コミットメッセージについて：** 各タスクのコミット例は日本語で書いてある。Conventional Commits の英語に直してからコミットする。PR のタイトルも同じ形式にする。

## Global Constraints

- TypeScript は `strict: true`。`any` を使わない
- **依存の向きは外側 → 内側だけ**（development.md 1 章）。`src/domain/` は `src/domain/` だけ、`src/usecases/` は domain と usecases だけ、`src/adapters/` は domain・usecases・adapters だけを import する。`src/architecture.test.ts` が通ること
- ブラウザの API（`window`・`document`・`localStorage`・`requestAnimationFrame`・Canvas）・React・外部パッケージを使うのは `src/drivers/` と `src/main.tsx` だけ（テストを除く）。`Math.random` は `src/domain/random.ts` の `defaultRng` の中だけで使い、ほかは引数の `Rng` で受け取る
- 場面の描画に外部ライブラリ（PixiJS など）を使わない。依存に入れてよいのは Global Constraints と各タスクで名前を挙げたものだけ
- ユースケース層の操作関数（`swipe`・`buy`・`tick`・`claimMission`）は、受け取った `GameState` を直接書き換える（コピーを作らない）。毎フレーム呼ばれるため。`GameState` を書き換えてよいのはユースケース層だけで、読むだけの側には `Readonly<GameState>` で渡す
- 命名・関数の大きさ（最大 100 行）・DRY・KISS・YAGNI・SOLID・値オブジェクト・デメテルの法則・継承より委譲（判断の理由をコメントに書く）は development.md 2・3 章に従う
- 調整用の数値は、層ごとに決めた 1 つのファイルだけに置く（development.md 3.6）。ゲームのルールは `src/domain/balance.ts` の `BALANCE`、見た目と入力は `src/adapters/presentationTuning.ts` の `PRESENTATION_TUNING`、ループ・保存・画面の配置は `src/drivers/driverTuning.ts` の `DRIVER_TUNING`。ほかのファイルに数値を直接書かない（CSS の見た目の値は `ui.css`・`styles.css` に書いてよい）
- 音を鳴らさない（MVP では無音）
- 点滅・画面の揺れ・全面の光など、目立つ演出を入れない（spec のアンチゴール）
- 場面の描画位置はすべて整数ドットに丸め、拡大時に色を混ぜない（`imageSmoothingEnabled = false`、`image-rendering: pixelated`）
- Node.js は 26 系（`.nvmrc` に `26`）、パッケージ管理は pnpm を使う。npm・yarn のコマンドは使わない
- ビルド・テスト・Lint・整形・型チェックは Vite+ の `vp` コマンドで行う（`vp dev`・`vp build`・`vp test`・`vp check`）。ESLint・Prettier は入れない
- テストファイルは `vite-plus/test` から `describe`・`it`・`it.each`・`expect`・`vi` を読み込む（各タスクのテストコードでは import 文を省略している）
- 外部のサーバー・CDN からスクリプト・フォント・画像を読み込まない（CSP を `'self'` に絞るため。design.md 12.5）
- 素材はリポジトリに置いてよいもの（生成 AI で作ったもの、再配布してよいフリー素材）だけを使い、`CREDITS.md` に記録する

## Review Focus

テストでは直接確かめにくいが、使う人が出会いやすい入力や状況。対応するテストは各タスクに入れてある。

- **一部だけ壊れた保存データ**（コインが `NaN`、アイテムのキーが欠けている、ミッションが 3 件ない）→ 落ちずに、直せる値は直し、直せなければ初期状態で始まる（「保存」タスク）
- **とても大きい数値**（`1e308` を超えて `Infinity` になる、値段が天文学的になる）→ 表示が `NaN` や崩れた文字にならず、買えないアイテムは買えない表示になる（「数値表示」「計算式」タスク）
- **タブを長時間隠して戻る** → 数値が急に飛ばず、隠していた間は見守り時間も増えない（「状態を変える操作」「ゲームループ」タスク）
- **2 本目の指・pointercancel・パネル上でのスワイプ** → スワイプとして数えない（「スワイプ入力」タスクのテストと実機確認）
- **画面の回転・ウィンドウサイズ変更・小数の devicePixelRatio（1.5 など）** → 拡大倍率が整数のまま再計算され、ドットがにじまず、黒い帯も出ない（「ドット絵キャンバス」タスク）

---

### Task: プロジェクトの土台・CI/CD・セキュリティ設定（T-setup）

**Files：**

- Create：`package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`tsconfig.json`、`vite.config.ts`、`index.html`、`src/main.tsx`、`src/drivers/ui/App.tsx`、`src/smoke.test.ts`、`src/test/setup.ts`、`src/test/setup.test.tsx`、`src/architecture.test.ts`、`.nvmrc`、`.gitignore`、`wrangler.jsonc`、`public/_headers`、`.github/workflows/ci.yml`、`.github/dependabot.yml`、`.github/pull_request_template.md`、`SECURITY.md`、`CREDITS.md`、`README.md`

**Interfaces：**

- Produces：`vp dev`・`vp build`・`vp test`・`vp check` が動くプロジェクト。GitHub の公開リポジトリ、main のルールセット、PR ごとのプレビュー URL、main への反映で本番公開される仕組み

**このタスクだけの進め方：** 空の公開リポジトリでセキュリティ設定を先に有効にしてから、最初の土台を main に直接 push する。ルールセットはその後に有効にする。ルールセットを有効にしたあとの残りの手順（Dependabot など）は、ブランチを切って PR で入れ、PR の流れ自体が動くことを確かめる。

- [ ] **Vite+ で React＋TypeScript のプロジェクトを作る**：`vp create` で React＋TypeScript のテンプレートを選び、パッケージマネージャーに pnpm を選ぶ。`.nvmrc` に `26` を書く。`package.json` の `packageManager` に使う pnpm のバージョンを固定する。TypeScript は 7 系、React は 19 系になっていることを確認する

- [ ] **テストと公開用の開発依存を入れる**：`vp add -D @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom wrangler` を実行し、`vite.config.ts` の `test` に `environment: "jsdom"` と `setupFiles: ["./src/test/setup.ts"]` を書く

- [ ] **pnpm の設定を書く**：`pnpm-workspace.yaml` に `minimumReleaseAge: 1440` を書く（design.md 12.1。Vite+ が `vp create` で書いた `overrides` は残す）

- [ ] **動作確認用のテストを書く**

```ts
// src/smoke.test.ts
import { describe, it, expect } from "vite-plus/test";
describe("smoke", () => {
  it("テスト環境が動く", () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **UI テストの共通設定を書く**：テスト関数をグローバルに置かない（`vite-plus/test` から読み込む）ので、Testing Library はテストごとの後片付けを自動では行わない。また `toBeEnabled()`・`toBeDisabled()` などは `@testing-library/jest-dom` を登録しないと使えない。この 2 つを `src/test/setup.ts` で行う

```ts
// src/test/setup.ts
import { afterEach, expect } from "vite-plus/test";
import { cleanup } from "@testing-library/react";
import * as matchers from "@testing-library/jest-dom/matchers";

expect.extend(matchers);
afterEach(() => {
  cleanup();
}); // 前のテストで描いた画面を消す
```

- `vp check` の型チェックで `toBeEnabled` などが「存在しない」と言われたら、`@testing-library/jest-dom` の型が `vite-plus/test` の `expect` に届いていない。`tsconfig.json` の `compilerOptions.types` に `@testing-library/jest-dom/vitest` を足して解決するか確かめる。それでも解決しなければ、`vite-plus/test` の `Assertion` に jest-dom の型を足す型宣言ファイルを置く

- [ ] **UI テストの設定が効いていることを確かめるテストを書く**

```tsx
// src/test/setup.test.tsx
import { describe, it, expect } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
describe("UI テストの設定", () => {
  it("jest-dom の判定が使える", () => {
    render(<button disabled>押せない</button>);
    expect(screen.getByRole("button", { name: "押せない" })).toBeDisabled();
  });
  it("前のテストの画面が片付いている", () => {
    render(<button>押せる</button>);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByRole("button")).toBeEnabled();
  });
});
```

- [ ] **層の依存の向きを確かめるテストを書く**（development.md 1.3）：この時点ではドライバー層（`main.tsx`・`App.tsx`）しかないが、最初から入れておき、以降のすべての PR で依存の向きが守られていることを確かめる

```ts
// src/architecture.test.ts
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
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

// "domain/state.ts" → "domain"。4 つの層のどれでもない場所（main.tsx など）はドライバー層とみなす
function layerOf(pathFromSrc: string): Layer {
  const top = pathFromSrc.split("/")[0];
  return LAYERS.find((layer) => layer === top) ?? "drivers";
}

function importedModulesOf(code: string): string[] {
  return [...code.matchAll(/(?:from|import)\s+["']([^"']+)["']/g)].map((match) => match[1]);
}

function resolveFromSrc(fromFile: string, specifier: string): string {
  return new URL(specifier, `file:///src/${fromFile}`).pathname.replace("/src/", "");
}

describe("層の依存の向き", () => {
  for (const [globPath, code] of Object.entries(SOURCES)) {
    const file = globPath.replace("./", "");
    const layer = layerOf(file);
    it(`${file}（${layer}）は許された層だけを import する`, () => {
      for (const specifier of importedModulesOf(code)) {
        const isPackage = !specifier.startsWith(".");
        const target = isPackage ? "外部パッケージ" : layerOf(resolveFromSrc(file, specifier));
        const allowed = isPackage
          ? layer === "drivers"
          : ALLOWED_IMPORTS[layer].includes(target as Layer);
        expect(allowed, `${file} が ${specifier}（${target}）を import している`).toBe(true);
      }
    });
  }
});
```

- `import.meta.glob` の型が見つからないと言われたら、Vite+ のテンプレートが用意しているクライアント用の型定義（`vite/client` 相当）が `tsconfig.json` に入っているか確かめる
- わざと `src/domain/` のファイルから `src/drivers/` を import してテストが失敗することを一度確かめ、元に戻す

- [ ] **関数の行数の上限を Lint に入れる**（development.md 3.2）：Vite+ の Lint（Oxlint）の設定に `max-lines-per-function`（最大 100 行、空行・コメントを含む）を入れる。使っている Oxlint にこのルールがなければ、その旨を README の開発の節に書き、PR のチェック欄で確かめる

- [ ] **`vp check`・`vp test`・`vp build` がすべて成功することを確認する**

- [ ] **公開用の設定ファイルを書く**：`wrangler.jsonc`（design.md 11.3 のとおり）と `public/_headers`（design.md 12.5 のとおり）。`vp build` 後の `dist/` に `_headers` がコピーされていることを確認する

- [ ] **CI を書く**：`.github/workflows/ci.yml` を design.md 11.2 のとおりに書く（ジョブ `ci` と、PR の変更行数を数える `pr-size`）。`actions/checkout` と `voidzero-dev/setup-vp` は、その時点の最新リリースのコミットのハッシュで固定し、同じ行にバージョンをコメントで書く

- [ ] **リポジトリの付属ファイルを書く**：
  - `.gitignore`：`node_modules`・`dist`・`.env*`・`.dev.vars*`・`.wrangler`
  - `.github/pull_request_template.md`：design.md 11.1 の 5 つの欄。最後の欄には development.md 5.4 のチェック項目をチェックボックスで並べ、変更行数を書く行を設ける
  - `SECURITY.md`：脆弱性は GitHub の「非公開での脆弱性報告」から連絡してほしい旨
  - `CREDITS.md`：見出しと表の列だけ（素材／種類／出どころ／ライセンス／クレジット表記の要不要）
  - `README.md`：ゲームの説明、`vp dev` での起動方法、docs への案内

- [ ] **最初の push の前に中身を確認する**：`git status` と `git diff --cached` で、次のものが含まれていないことを確認する
  - `.env*`・`.dev.vars*` などの秘密情報が入ったファイル
  - `node_modules`・`dist`・`.wrangler`
  - ライセンスを確認していない素材（この時点では素材を入れない）
  - 自分の PC のパスやメールアドレスなどの個人情報が書かれた設定ファイル

- [ ] **GitHub に空の公開リポジトリを作り、push の前にセキュリティ設定を有効にする**（README なども GitHub 上では作らず、空のまま作る）：
  - secret scanning と push protection
  - Dependabot alerts と Dependabot security updates
  - 非公開での脆弱性報告（private vulnerability reporting）
  - GitHub アカウントの 2 段階認証（まだなら）

- [ ] **ここまでを main に直接 push する**（コミット例：`chore: プロジェクトの土台を作成`）。Actions の CI が緑になることを確認する

- [ ] **残りの GitHub の設定を有効にする**：
  - main のルールセット：PR 必須、CI のジョブ `ci` と `pr-size` の成功が必須、強制 push と削除の禁止（「直線的な履歴を必須」は有効にしない。ADR-0018）
  - マージ方法は merge commit だけを許可し、マージコミットの件名・本文を PR のタイトル・説明にする。マージ後にブランチを自動で削除する
  - CodeQL の既定の設定（default setup）。コードが push されてから有効にする

- [ ] **Cloudflare Workers Builds をつなぐ**：Cloudflare のダッシュボードで Worker を作ってこのリポジトリをつなぎ、design.md 11.3 の表のとおりに設定する。Cloudflare アカウントの 2 段階認証も有効にする。main のビルドが成功し、`*.workers.dev` の URL でページが開き、レスポンスに `_headers` のヘッダーが付いていることを開発者ツールで確認する
  - `vp build` が Workers Builds のビルド環境で動かない場合は、design.md 11.3 の最後の項目のとおり GitHub Actions からの公開に切り替える

- [ ] **PR の流れを確かめる**：`chore/t-setup-dependabot` ブランチを切り、`.github/dependabot.yml`（design.md 12.1：`npm` と `github-actions` を週 1 回、npm は開発用・本番用でグループ化、`cooldown` 3 日）を追加する。CI に `dependency-review` のジョブ（design.md 11.2。`actions/dependency-review-action` をハッシュで固定）を足し、main のルールセットの必須のジョブに `dependency-review` を加える。PR を出して、次の点を確かめる
  - CI（`ci`・`dependency-review`・`pr-size`）が走り、成功するまでマージボタンが押せない
  - 試しに 200 行を超える変更を含めると `pr-size` が失敗することを確かめ、その変更は取り除く
  - PR にプレビュー URL のコメントが付き、スマホで開ける
  - merge commit で main に入り、本番が更新される

- [ ] **マージする**（コミット例：`chore: 依存パッケージの自動更新と依存関係のレビューを追加`）

---

### Task: 調整値・乱数・計算式（T-formulas）

**Files：**

- Create：`src/domain/balance.ts`、`src/domain/random.ts`、`src/domain/state.ts`、`src/domain/formulas.ts`
- Test：`src/domain/formulas.test.ts`

**Interfaces：**

- Produces：
  - `type Rng = () => number`（0 以上 1 未満を返す）、`const defaultRng: Rng`、`function fixedRng(...values: number[]): Rng`（テスト用。値を順に返し、尽きたら最後の値を返し続ける）
  - `BALANCE`（ゲームのルールの調整値。下記）
  - `type ItemId = "swipeFertilizer" | "sprinkler" | "sprinklerFertilizer" | "critChance" | "critPower"`、`const ITEM_IDS: readonly ItemId[]`
  - `type MissionKind = "totalHeight" | "watchTime" | "swipeCount" | "sprinklerCount"`
  - `interface Mission { id: string; kind: MissionKind; target: number; baseline: number; reward: number; completed: boolean }`
  - `interface GameState`（design.md 4 章のとおり。`savedAt` は持たない）、`const SAVE_VERSION = 1`、`function createInitialState(): GameState`（`missions: []`、`sprinklerRemainingSec: BALANCE.sprinkler.intervalSec`）
  - `function swipeGrowth(state: Readonly<GameState>): number`、`function critChance(state: Readonly<GameState>): number`、`function critMultiplier(state: Readonly<GameState>): number`、`function sprinklerGrowthPerTick(state: Readonly<GameState>): number`、`function growthPerSecond(state: Readonly<GameState>): number`
  - `function itemPrice(itemId: ItemId, ownedCount: number): number`
  - `const CRIT_CHANCE_MAX_LEVEL: number`（急成長の確率が上限に届くレベル。`Math.round((maxChance − baseChance) ÷ chancePerLevel)` で求め、初期値では 45）
  - `function isAtMaxLevel(state: Readonly<GameState>, itemId: ItemId): boolean`（これ以上は買えない上限のレベルに達しているか。今は急成長の確率アップだけに上限がある）
  - `function canBuy(state: Readonly<GameState>, itemId: ItemId): boolean`
  - `function coinsForGrowth(meters: number): number`

`BALANCE` の値（design.md 5.2 から）。ここにはゲームのルールの調整値だけを置く。見た目・入力・ブラウザ側の調整値は、それぞれの層の調整値ファイルに置く（development.md 3.6）：

```ts
export const BALANCE = {
  swipe: { baseGrowth: 1, fertilizerEffect: 1.0 },
  crit: {
    baseChance: 0.05,
    chancePerLevel: 0.01,
    maxChance: 0.5,
    baseMultiplier: 10,
    multiplierPerLevel: 2,
  },
  sprinkler: { growthPerUnit: 2, fertilizerEffect: 0.5, intervalSec: 1 },
  coinsPerMeter: 1,
  price: {
    growthRate: 1.15,
    base: {
      swipeFertilizer: 10,
      sprinkler: 15,
      sprinklerFertilizer: 100,
      critChance: 50,
      critPower: 50,
    },
  },
} as const;
```

- [ ] **失敗するテストを書く**

```ts
// src/domain/formulas.test.ts
describe("formulas", () => {
  it("初期状態のスワイプ成長量は 1m", () => {
    expect(swipeGrowth(createInitialState())).toBe(1);
  });
  it("スワイプ用肥料 Lv2 で 3m", () => {
    const s = createInitialState();
    s.items.swipeFertilizer = 2;
    expect(swipeGrowth(s)).toBe(3);
  });
  it("急成長の確率は初期 5%、Lv3 で 8%", () => {
    const s = createInitialState();
    expect(critChance(s)).toBeCloseTo(0.05);
    s.items.critChance = 3;
    expect(critChance(s)).toBeCloseTo(0.08);
  });
  it("急成長の確率は 50% で頭打ち", () => {
    const s = createInitialState();
    s.items.critChance = 100;
    expect(critChance(s)).toBeCloseTo(0.5);
  });
  it("急成長の倍率は初期 10、Lv2 で 14", () => {
    const s = createInitialState();
    s.items.critPower = 2;
    expect(critMultiplier(s)).toBe(14);
  });
  it("スプリンクラー 3 台・肥料 Lv2 で 1 回 12m", () => {
    const s = createInitialState();
    s.items.sprinkler = 3;
    s.items.sprinklerFertilizer = 2;
    expect(sprinklerGrowthPerTick(s)).toBe(12);
    expect(growthPerSecond(s)).toBe(12);
  });
  it("スプリンクラー 0 台なら毎秒 0m", () => {
    expect(growthPerSecond(createInitialState())).toBe(0);
  });
  it("値段は 基本価格 × 1.15^所持数", () => {
    expect(itemPrice("sprinkler", 0)).toBe(15);
    expect(itemPrice("sprinkler", 2)).toBeCloseTo(15 * 1.15 ** 2);
  });
  it("コインが足りなければ買えない", () => {
    const s = createInitialState();
    s.coins = 9;
    expect(canBuy(s, "swipeFertilizer")).toBe(false);
    s.coins = 10;
    expect(canBuy(s, "swipeFertilizer")).toBe(true);
  });
  it("上限に届くレベルは 45", () => {
    expect(CRIT_CHANCE_MAX_LEVEL).toBe(45);
  });
  it("急成長の確率アップは Lv45 で上限、Lv44 ではまだ上限でない", () => {
    const s = createInitialState();
    s.items.critChance = 44;
    expect(isAtMaxLevel(s, "critChance")).toBe(false);
    s.items.critChance = 45;
    expect(isAtMaxLevel(s, "critChance")).toBe(true);
  });
  it("上限のないアイテムは、いくつ持っていても上限にならない", () => {
    const s = createInitialState();
    s.items.sprinkler = 1_000;
    expect(isAtMaxLevel(s, "sprinkler")).toBe(false);
  });
  it("急成長の確率が上限なら確率アップは買えない", () => {
    const s = createInitialState();
    s.items.critChance = 45;
    s.coins = 1e300;
    expect(canBuy(s, "critChance")).toBe(false);
  });
  it("上限の 1 つ手前（Lv44）なら確率アップを買える", () => {
    const s = createInitialState();
    s.items.critChance = 44;
    s.coins = 1e300;
    expect(canBuy(s, "critChance")).toBe(true);
  });
  it("値段が Infinity になったら買えない", () => {
    const s = createInitialState();
    s.items.sprinkler = 10_000;
    s.coins = Number.MAX_VALUE;
    expect(canBuy(s, "sprinkler")).toBe(false);
  });
  it("1m で 1 コイン", () => {
    expect(coinsForGrowth(7)).toBe(7);
  });
  it("fixedRng は値を順に返し、最後の値を繰り返す", () => {
    const r = fixedRng(0.1, 0.9);
    expect([r(), r(), r()]).toEqual([0.1, 0.9, 0.9]);
  });
});
```

- [ ] **テストを実行し、関数がないため失敗することを確認する**：`vp test src/domain/formulas.test.ts`

- [ ] **`balance.ts`・`random.ts`・`state.ts`・`formulas.ts` を実装する**。式は design.md 5.2 のとおり。値段は丸めず、表示側で丸める。`canBuy` は「値段が有限」「コイン ≥ 値段」「`isAtMaxLevel` が false」をすべて満たすときだけ true。上限の判定は確率（小数）同士ではなくレベル（整数）同士で比べる。`0.05 + 0.01 × Lv` のような小数の計算は誤差が出て、上限ちょうどのレベルでも「上限未満」と判定されるおそれがあるため。`critChance` も `min(所持数, CRIT_CHANCE_MAX_LEVEL)` を使って計算する

- [ ] **テストが通ることを確認する**：`vp test src/domain/formulas.test.ts`

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: 調整値と成長・値段の計算式を追加`）

---

### Task: 状態を変える操作（T-actions）

**Files：**

- Create：`src/usecases/actions.ts`
- Test：`src/usecases/actions.test.ts`

**Interfaces：**

- Consumes：T-formulas の全体
- Produces：
  - `interface SwipeResult { grown: number; crit: boolean }`、`function swipe(state: GameState, rng: Rng): SwipeResult`
  - `function buy(state: GameState, itemId: ItemId): boolean`
  - `interface TickResult { autoGrown: number }`、`function tick(state: GameState, dtSec: number, isVisible: boolean): TickResult`
  - `function grow(state: GameState, meters: number): void`（高さとコインを増やす共通処理）

- [ ] **失敗するテストを書く**

```ts
// src/usecases/actions.test.ts
describe("swipe", () => {
  it("急成長しないとき 1m 伸び、1 コイン増え、回数が 1 増える", () => {
    const s = createInitialState();
    expect(swipe(s, fixedRng(0.99))).toEqual({ grown: 1, crit: false });
    expect(s.height).toBe(1);
    expect(s.coins).toBe(1);
    expect(s.statistics.totalSwipes).toBe(1);
  });
  it("乱数が確率未満なら急成長して 10m 伸びる", () => {
    const s = createInitialState();
    expect(swipe(s, fixedRng(0.01))).toEqual({ grown: 10, crit: true });
  });
});
describe("buy", () => {
  it("買えるとき値段を引いて所持数を増やす", () => {
    const s = createInitialState();
    s.coins = 20;
    expect(buy(s, "swipeFertilizer")).toBe(true);
    expect(s.coins).toBe(10);
    expect(s.items.swipeFertilizer).toBe(1);
  });
  it("買えないとき何も変えない", () => {
    const s = createInitialState();
    s.coins = 5;
    expect(buy(s, "sprinkler")).toBe(false);
    expect(s.coins).toBe(5);
    expect(s.items.sprinkler).toBe(0);
  });
});
describe("tick", () => {
  it("スプリンクラー 1 台で 1 秒ごとに 2m 伸びる", () => {
    const s = createInitialState();
    s.items.sprinkler = 1;
    expect(tick(s, 0.5, true).autoGrown).toBe(0);
    expect(tick(s, 0.5, true).autoGrown).toBe(2);
    expect(s.height).toBe(2);
    expect(s.coins).toBe(2);
  });
  it("dt が 2.5 秒なら 2 回分伸びる", () => {
    const s = createInitialState();
    s.items.sprinkler = 1;
    expect(tick(s, 2.5, true).autoGrown).toBe(4);
  });
  it("スプリンクラー 0 台なら伸びず、残り秒は間隔のまま", () => {
    const s = createInitialState();
    tick(s, 5, true);
    expect(s.height).toBe(0);
    expect(s.sprinklerRemainingSec).toBe(1);
  });
  it("表示中だけ見守り時間が増える", () => {
    const s = createInitialState();
    tick(s, 0.2, true);
    tick(s, 0.2, false);
    expect(s.statistics.totalWatchSeconds).toBeCloseTo(0.2);
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**：`vp test src/usecases/actions.test.ts`

- [ ] **`actions.ts` を実装する**。急成長は `rng() < critChance(state)` で判定する。`tick` は `sprinklerRemainingSec` から dt を引き、0 以下になるたびに 1 回分成長させて間隔を足す（スプリンクラー 0 台なら残り秒を間隔に戻すだけ）

- [ ] **テストが通ることを確認する**

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: スワイプ・購入・時間経過の操作を追加`）

---

### Task: ミッション（T-missions）

**Files：**

- Create：`src/domain/missions.ts`、`src/domain/testHelpers.ts`（テスト専用。`forceProgress(state: GameState, mission: Mission): void`：種類に応じて `height`・`statistics.totalWatchSeconds`・`statistics.totalSwipes`・`items.sprinkler` を直接書き換え、進み具合を目標以上にする。**`grow` は使わない**。`grow` はコインも増やすので、「達成しても報酬はまだ入らない」ことを確かめるテストが成り立たなくなるため）
- Modify：`src/domain/state.ts`（`createInitialState(rng: Rng = defaultRng)` にし、最後に `fillMissions` で 3 件入れる）、`src/usecases/actions.ts`（`claimMission` を追加し、`swipe`・`buy`・`tick` の最後に `updateMissionCompletion(state)` を呼ぶ）
- Test：`src/domain/missions.test.ts`、`src/usecases/claimMission.test.ts`

**Interfaces：**

- Consumes：T-formulas、T-actions
- Produces（エンティティ層 `src/domain/missions.ts`）：
  - `interface MissionRule { current(state: Readonly<GameState>): number; baseline(state: Readonly<GameState>): number; target(state: Readonly<GameState>, missionSerial: number): number; reward(state: Readonly<GameState>, target: number): number }`、`const MISSION_RULES: Record<MissionKind, MissionRule>`（種類ごとの決まりを 1 か所にまとめる。下の表の 1 行が 1 項目。development.md 2.1・2.2）
  - `function generateMission(state: GameState, excludedKinds: MissionKind[], rng: Rng): Mission`（目標値・報酬・`id` には **1 増やす前の** `missionSerial` を使い、作ったあとで `missionSerial` を 1 増やす。最初のミッションは `n = 0`、`id` は `"m0"`）
  - `function fillMissions(state: GameState, rng: Rng): void`（3 件になるまで種類が重ならないように追加）
  - `function missionProgress(state: Readonly<GameState>, mission: Mission): { current: number; target: number }`
  - `function updateMissionCompletion(state: GameState): void`
- Produces（ユースケース層 `src/usecases/actions.ts`）：
  - `function claimMission(state: GameState, missionId: string, rng: Rng): number`（受け取った額。受け取れなければ 0）

目標値と報酬（design.md 5.3。`n` は 1 増やす前の `missionSerial`。報酬と目標値は `Math.ceil` で整数にする）：

| 種類            | target                | reward                                          | current（今の値）              | baseline（出現時点の値）                  |
| --------------- | --------------------- | ----------------------------------------------- | ------------------------------ | ----------------------------------------- |
| totalHeight     | `50 × 1.5^(n/3)`      | `target × 0.5`                                  | `height`                       | 出現時点の `height`                       |
| watchTime（秒） | `min(3 + n, 30) × 60` | `growthPerSecond × 60 + 20`                     | `statistics.totalWatchSeconds` | 出現時点の `statistics.totalWatchSeconds` |
| swipeCount      | `30 × 1.2^(n/3)`      | `target × 2 + growthPerSecond × 10`             | `statistics.totalSwipes`       | 出現時点の `statistics.totalSwipes`       |
| sprinklerCount  | `items.sprinkler + 1` | `itemPrice("sprinkler", items.sprinkler) × 0.5` | `items.sprinkler`              | 常に 0                                    |

進み具合は `current − baseline`。`missionProgress` と `generateMission` は `MISSION_RULES` を引くだけにし、種類ごとの `switch` を書かない。

- [ ] **失敗するテストを書く**

```ts
// src/domain/missions.test.ts
describe("missions", () => {
  it("初期状態でミッションが 3 件あり、種類が重ならない", () => {
    const s = createInitialState(fixedRng(0));
    expect(s.missions).toHaveLength(3);
    expect(new Set(s.missions.map((m) => m.kind)).size).toBe(3);
  });
  it("最初のミッションは n = 0 で作られ、id は m0", () => {
    const s = createInitialState();
    s.missions = [];
    s.missionSerial = 0;
    const m = generateMission(s, ["watchTime", "swipeCount", "sprinklerCount"], fixedRng(0));
    expect(m.id).toBe("m0");
    expect(m.target).toBe(50);
    expect(s.missionSerial).toBe(1);
  });
  it("totalHeight は出現時点からの増分で進む", () => {
    const s = createInitialState();
    s.height = 100;
    s.missions = [];
    const m = generateMission(s, ["watchTime", "swipeCount", "sprinklerCount"], fixedRng(0));
    s.height = 130;
    expect(m.kind).toBe("totalHeight");
    expect(missionProgress(s, m).current).toBe(30);
  });
  it("達成すると completed になるが、報酬はまだ入らない", () => {
    const s = createInitialState(fixedRng(0));
    const m = s.missions[0];
    const coinsBefore = s.coins;
    forceProgress(s, m); // src/domain/testHelpers.ts
    updateMissionCompletion(s);
    expect(m.completed).toBe(true);
    expect(s.coins).toBe(coinsBefore);
  });
  it("報酬は出現時に固定され、あとで毎秒成長量が増えても変わらない", () => {
    const s = createInitialState();
    s.missions = [];
    const m = generateMission(s, ["totalHeight", "swipeCount", "sprinklerCount"], fixedRng(0));
    const reward = m.reward;
    s.items.sprinkler = 50;
    updateMissionCompletion(s);
    expect(m.reward).toBe(reward);
  });
  it("見守り時間の目標は 30 分で頭打ち", () => {
    const s = createInitialState();
    s.missions = [];
    s.missionSerial = 100;
    const m = generateMission(s, ["totalHeight", "swipeCount", "sprinklerCount"], fixedRng(0));
    expect(m.target).toBe(30 * 60);
  });
});
```

```ts
// src/usecases/claimMission.test.ts
describe("claimMission", () => {
  it("報酬が入り、同じ枠に新しいミッションが入る", () => {
    const s = createInitialState(fixedRng(0));
    const m = s.missions[1];
    forceProgress(s, m);
    updateMissionCompletion(s);
    const before = s.coins;
    expect(claimMission(s, m.id, fixedRng(0))).toBe(m.reward);
    expect(s.coins).toBe(before + m.reward);
    expect(s.missions[1].id).not.toBe(m.id);
    expect(s.missions).toHaveLength(3);
    expect(new Set(s.missions.map((x) => x.kind)).size).toBe(3);
  });
  it("未達成のミッションは受け取れない", () => {
    const s = createInitialState(fixedRng(0));
    expect(claimMission(s, s.missions[0].id, fixedRng(0))).toBe(0);
  });
  it("swipe の中で達成判定が行われる", () => {
    const s = createInitialState(fixedRng(0));
    const m = s.missions.find((x) => x.kind === "swipeCount")!;
    for (let i = 0; i < m.target; i++) swipe(s, fixedRng(0.99));
    expect(m.completed).toBe(true);
  });
});
```

（`createInitialState(fixedRng(0))` で必ず swipeCount が含まれるよう、種類の選び方は「残っている種類の配列から `floor(rng() × 残り数)` 番目」とし、配列の順は `["totalHeight", "watchTime", "swipeCount", "sprinklerCount"]` に固定する）

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **`missions.ts` を実装し、`state.ts`・`actions.ts` を変更する**

- [ ] **T-formulas・T-actions を含め、すべてのテストが通ることを確認する**：`vp test`

**PR の分け方（例）：** ① エンティティ層（`MISSION_RULES`・`generateMission`・`fillMissions`・`missionProgress`・`updateMissionCompletion`、`state.ts` の変更、`testHelpers.ts`、`missions.test.ts`）② ユースケース層（`claimMission` と、`swipe`・`buy`・`tick` からの達成判定の呼び出し、`claimMission.test.ts`）

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: 自動で達成しタップで受け取るミッションを追加`）

---

### Task: 節目とステージ（T-stages）

**Files：**

- Create：`src/domain/stages.ts`（エンティティ層：どの高さでどのステージ・節目か）、`src/adapters/scene/worldScale.ts`（アダプター層：縮尺・世界のドット座標・背景の混ぜ方。見た目の決まりなのでエンティティに入れない。ADR-0016）、`src/adapters/presentationTuning.ts`（アダプター層の調整値。development.md 3.6）
- Test：`src/domain/stages.test.ts`、`src/adapters/scene/worldScale.test.ts`

**Interfaces：**

- Produces（`src/domain/stages.ts`）：
  - `type StageId = "sky" | "space" | "stage3"`、`const STAGES: readonly { id: StageId; fromHeight: number }[]`
  - `const MILESTONES: readonly number[]`（節目の高さの表。この先は 10 倍ごとに続く）
  - `function stageAt(height: number): StageId`
  - `function milestoneIndexAt(height: number): number`（どの節目まで到達したか。0m〜10m 未満は 0）
  - `function previousMilestone(height: number): number`（到達済みの節目のうち一番高いもの。最初の節目の手前では 0。高さメーターに使う）
  - `function nextMilestone(height: number): number`（次の節目の高さ）
- Produces（`src/adapters/presentationTuning.ts`）：
  - `const PRESENTATION_TUNING`（このタスクでは `dotsPerMeter` と `backgroundBlendRatio` を入れる。以降のタスクで項目を足す）
- Produces（`src/adapters/scene/worldScale.ts`）：
  - `function backgroundBlend(height: number): { from: StageId; to: StageId; progress: number }`
  - `function heightToWorldDots(height: number): number`（高さ → 「世界のドット座標」。ステージごとの縮尺で積み上げる）
  - `function worldDotsToHeight(worldDots: number): number`（`heightToWorldDots` の逆。葉・花の位置の高さから節目を求めるのに使う）

値（design.md 5.4。縮尺は初期値）：

- `STAGES = [{ id: "sky", fromHeight: 0 }, { id: "space", fromHeight: 1_000 }, { id: "stage3", fromHeight: 1_000_000 }]`
- `MILESTONES = [10, 50, 200, 1_000, 5_000, 50_000, 500_000]`、以降は 10 倍ごと（5,000,000、50,000,000…）
- `PRESENTATION_TUNING = { dotsPerMeter: { sky: 4, space: 0.04, stage3: 0.0004 }, backgroundBlendRatio: 0.1 }`
- 背景の混ぜ合わせ：各境目 `b` について、`(1 − backgroundBlendRatio) × b` 〜 `(1 + backgroundBlendRatio) × b` の間で `progress` が 0 → 1 に直線的に変わる。それ以外は `from === to`、`progress = 0`

- [ ] **失敗するテストを書く**

```ts
// src/domain/stages.test.ts
describe("stages", () => {
  it("ステージの境目", () => {
    expect(stageAt(999)).toBe("sky");
    expect(stageAt(1_000)).toBe("space");
    expect(stageAt(2_000_000)).toBe("stage3");
  });
  it("節目の番号", () => {
    expect(milestoneIndexAt(9)).toBe(0);
    expect(milestoneIndexAt(10)).toBe(1);
    expect(milestoneIndexAt(500_000)).toBe(7);
    expect(milestoneIndexAt(5_000_000)).toBe(8);
  });
  it("前の節目", () => {
    expect(previousMilestone(9)).toBe(0);
    expect(previousMilestone(30)).toBe(10);
    expect(previousMilestone(50)).toBe(50);
    expect(previousMilestone(600_000)).toBe(500_000);
  });
  it("次の節目", () => {
    expect(nextMilestone(0)).toBe(10);
    expect(nextMilestone(600_000)).toBe(5_000_000);
  });
});
```

```ts
// src/adapters/scene/worldScale.test.ts
describe("worldScale", () => {
  it("境目の手前 10% から背景が混ざり始める", () => {
    expect(backgroundBlend(800)).toEqual({ from: "sky", to: "sky", progress: 0 });
    const mid = backgroundBlend(1_000);
    expect(mid.from).toBe("sky");
    expect(mid.to).toBe("space");
    expect(mid.progress).toBeCloseTo(0.5);
  });
  it("世界のドット座標は境目で連続し、単調に増える", () => {
    expect(heightToWorldDots(1_000)).toBe(4_000);
    expect(heightToWorldDots(1_000 + 100)).toBeCloseTo(4_000 + 4);
    const xs = [0, 1, 999, 1_000, 1_001, 999_999, 1_000_000, 1e9].map(heightToWorldDots);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
  });
  it("worldDotsToHeight は heightToWorldDots の逆", () => {
    for (const h of [0, 5, 999, 1_000, 123_456, 1_000_000, 3e7])
      expect(worldDotsToHeight(heightToWorldDots(h))).toBeCloseTo(h, 6);
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **`stages.ts`・`presentationTuning.ts`・`worldScale.ts` を実装する**

- [ ] **テストが通ることを確認する**

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: 節目とステージの定義を追加`）

---

### Task: 保存と読み込み（T-save）

**Files：**

- Create：`src/adapters/persistence/save.ts`、`src/drivers/autosave.ts`
- Test：`src/adapters/persistence/save.test.ts`、`src/drivers/autosave.test.ts`

**Interfaces：**

- Consumes：T-formulas（`GameState`・`SAVE_VERSION`・`createInitialState`・`ITEM_IDS`）、T-missions（`fillMissions`）
- Produces（`src/adapters/persistence/save.ts`）：
  - `const SAVE_KEY = "swipe-increment-game/save"`
  - `function serialize(state: Readonly<GameState>, nowMs: number): string`（`{ ...state, savedAt: nowMs }` の JSON）
  - `function deserialize(savedText: string | null, rng: Rng): GameState`
  - `function saveToStorage(storage: Pick<Storage, "setItem">, state: Readonly<GameState>, nowMs: number): boolean`（保存できたら true。例外は外に出さず false を返す。警告の表示は呼び出し側のドライバー層で行う）
  - `function loadFromStorage(storage: Pick<Storage, "getItem">, rng: Rng): GameState`
- Produces（`src/drivers/autosave.ts`）：
  - `interface VisibilitySource extends EventTarget { readonly visibilityState: DocumentVisibilityState }`
  - `interface AutosaveOptions { save: () => void; documentEvents: VisibilitySource; windowEvents: EventTarget; intervalMs: number }`
  - `function startAutosave(options: AutosaveOptions): () => void`（戻り値は停止関数。本番では `documentEvents` に `document`、`windowEvents` に `window` を渡す）

`deserialize` の直し方：

- `null`・JSON として読めない・オブジェクトでない → `createInitialState(rng)`
- `version` が `SAVE_VERSION` より新しい → `createInitialState(rng)`
- 数値の項目（`height`・`coins`・`statistics` の各項目・`missionSerial`・`sprinklerRemainingSec`・各アイテム）が有限の 0 以上の数でなければ、その項目だけ初期値にする
- `missions` が配列でない、または中身が Mission の形でないものは捨て、`fillMissions` で 3 件にする

- [ ] **失敗するテストを書く**

```ts
// src/adapters/persistence/save.test.ts
describe("save", () => {
  it("保存して読み込むと同じ状態に戻る", () => {
    const s = createInitialState(fixedRng(0));
    s.height = 123;
    s.coins = 45;
    s.items.sprinkler = 3;
    const loaded = deserialize(serialize(s, 1_000), fixedRng(0));
    expect(loaded.height).toBe(123);
    expect(loaded.coins).toBe(45);
    expect(loaded.items.sprinkler).toBe(3);
    expect(loaded.missions).toEqual(s.missions);
  });
  it("null・壊れた JSON は初期状態", () => {
    expect(deserialize(null, fixedRng(0)).height).toBe(0);
    expect(deserialize("{broken", fixedRng(0)).height).toBe(0);
  });
  it("NaN のコインだけ初期値に戻し、ほかは残す", () => {
    const raw = JSON.stringify({ ...createInitialState(fixedRng(0)), height: 50, coins: "NaN" });
    const s = deserialize(raw, fixedRng(0));
    expect(s.coins).toBe(0);
    expect(s.height).toBe(50);
  });
  it("アイテムのキーが欠けていたら 0 で補う", () => {
    const base = createInitialState(fixedRng(0));
    const raw = JSON.stringify({ ...base, items: { sprinkler: 2 } });
    const s = deserialize(raw, fixedRng(0));
    expect(s.items.sprinkler).toBe(2);
    expect(s.items.critPower).toBe(0);
  });
  it("ミッションが足りなければ 3 件に補う", () => {
    const raw = JSON.stringify({ ...createInitialState(fixedRng(0)), missions: [] });
    expect(deserialize(raw, fixedRng(0)).missions).toHaveLength(3);
  });
  it("未来のバージョンは初期状態", () => {
    const raw = JSON.stringify({ ...createInitialState(fixedRng(0)), version: 999, height: 10 });
    expect(deserialize(raw, fixedRng(0)).height).toBe(0);
  });
  it("setItem が例外を投げても落ちず、false を返す", () => {
    expect(
      saveToStorage(
        {
          setItem: () => {
            throw new Error("quota");
          },
        },
        createInitialState(),
        0,
      ),
    ).toBe(false);
  });
});
```

```ts
// src/drivers/autosave.test.ts
describe("autosave", () => {
  it("10 秒ごと・hidden になったとき・pagehide のときに保存する", () => {
    vi.useFakeTimers();
    const save = vi.fn();
    const doc = Object.assign(new EventTarget(), {
      visibilityState: "visible" as DocumentVisibilityState,
    });
    const win = new EventTarget();
    const stop = startAutosave({
      save,
      documentEvents: doc,
      windowEvents: win,
      intervalMs: 10_000,
    });
    vi.advanceTimersByTime(10_000);
    expect(save).toHaveBeenCalledTimes(1);
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(save).toHaveBeenCalledTimes(2);
    win.dispatchEvent(new Event("pagehide"));
    expect(save).toHaveBeenCalledTimes(3);
    stop();
    vi.advanceTimersByTime(30_000);
    expect(save).toHaveBeenCalledTimes(3);
    vi.useRealTimers();
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **`save.ts`・`autosave.ts` を実装する**

- [ ] **テストが通ることを確認する**

**PR の分け方（例）：** ① `serialize`・`deserialize` とテスト ② `saveToStorage`・`loadFromStorage` とテスト ③ `autosave.ts` とテスト

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: ブラウザへの自動保存と壊れたデータの復旧を追加`）

---

### Task: 数値表示とストア（T-store）

**Files：**

- Create：`src/adapters/presenters/format.ts`、`src/adapters/presenters/store.ts`、`src/adapters/presenters/snapshot.ts`、`src/drivers/ui/useGameSnapshot.ts`、`src/drivers/driverTuning.ts`（ドライバー層の調整値。このタスクでは `uiRefreshMs: 100` を入れる。development.md 3.6）
- Test：`src/adapters/presenters/format.test.ts`、`src/adapters/presenters/store.test.ts`、`src/adapters/presenters/snapshot.test.ts`

**Interfaces：**

- Consumes：T-formulas、T-missions（`missionProgress`）
- Produces：
  - `function formatNumber(value: number): string`
  - `interface GameStore { getState(): GameState; getVersion(): number; markChanged(): void }`、`function createStore(initialState: GameState): GameStore`（操作のたびに呼び出し側が `markChanged()` で version を増やす）
  - `interface ItemSnapshot { ownedCount: number; price: number; canBuy: boolean; isAtMaxLevel: boolean }`
  - `interface MissionSnapshot { id: string; kind: MissionKind; current: number; target: number; reward: number; completed: boolean }`
  - `interface GameSnapshot { height: number; coins: number; growthPerSecond: number; items: Record<ItemId, ItemSnapshot>; missions: MissionSnapshot[] }`
  - `function toSnapshot(state: Readonly<GameState>): GameSnapshot`（`snapshot.ts`）
  - `function useGameSnapshot(store: GameStore, refreshMs: number): GameSnapshot`（`setInterval` で refreshMs ごとに version を確認し、変わっていれば `toSnapshot` し直す）
  - `const DRIVER_TUNING`（`driverTuning.ts`）

`formatNumber` の規則（design.md 8.5）：1,000 未満は小数を切り捨てた整数。以降は `K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc` の接尾辞で、有効数字 3 桁（例 `1.23K`、`12.3K`、`123K`）。桁は四捨五入せず切り捨てる（浮動小数点の誤差で 1 つ下の値にならないよう注意する）。`1e36` 以上は `1.23e36` 形式。`NaN` は `"0"`、`Infinity` は `"∞"`。

- [ ] **失敗するテストを書く**

```ts
// src/adapters/presenters/format.test.ts
describe("formatNumber", () => {
  it.each([
    [0, "0"],
    [999.9, "999"],
    [1_000, "1.00K"],
    [12_345, "12.3K"],
    [123_456, "123K"],
    [1_234_567, "1.23M"],
    [999_999, "999K"],
    [1_230_000, "1.23M"],
    [1.5e33, "1.50Dc"],
    [1.234e36, "1.23e36"],
    [NaN, "0"],
    [Infinity, "∞"],
  ])("%s → %s", (n, s) => {
    expect(formatNumber(n)).toBe(s);
  });
});
```

```ts
// src/adapters/presenters/store.test.ts
describe("store", () => {
  it("markChanged で version が増える", () => {
    const st = createStore(createInitialState());
    const v = st.getVersion();
    st.markChanged();
    expect(st.getVersion()).toBe(v + 1);
  });
});
```

```ts
// src/adapters/presenters/snapshot.test.ts
describe("snapshot", () => {
  it("snapshot は状態のコピーで、あとで状態を変えても変わらない", () => {
    const s = createInitialState(fixedRng(0));
    s.coins = 20;
    const snap = toSnapshot(s);
    s.coins = 0;
    expect(snap.coins).toBe(20);
    expect(snap.items.swipeFertilizer.canBuy).toBe(true);
    expect(snap.missions).toHaveLength(3);
  });
  it("上限に達したアイテムは isAtMaxLevel が true", () => {
    const s = createInitialState(fixedRng(0));
    s.items.critChance = 45;
    expect(toSnapshot(s).items.critChance.isAtMaxLevel).toBe(true);
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **実装する**

- [ ] **テストが通ることを確認する**

**PR の分け方（例）：** ① `format.ts` とテスト ② `store.ts`・`snapshot.ts` とテスト ③ `useGameSnapshot.ts`・`driverTuning.ts`

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: 数値の表示形式と UI 用のスナップショットを追加`）

---

### Task: スワイプ入力（T-input）

**Files：**

- Create：`src/adapters/input/swipeDetector.ts`、`src/drivers/input/pointerBinding.ts`、`src/styles.css`
- Modify：`src/adapters/presentationTuning.ts`（`swipe: { minDistancePx: 40, maxDurationMs: 700 }` を追加）、`index.html`（viewport：`width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`）、`src/main.tsx`（`styles.css` を読み込む）
- Test：`src/adapters/input/swipeDetector.test.ts`

**Interfaces：**

- Consumes：`PRESENTATION_TUNING.swipe`
- Produces：
  - `interface PointerSample { leftPx: number; topPx: number; timeMs: number }`（画面の左端・上端からの距離と、時刻）
  - `interface SwipeThresholds { minDistancePx: number; maxDurationMs: number }`
  - `function isDownSwipe(start: PointerSample, end: PointerSample, thresholds: SwipeThresholds = PRESENTATION_TUNING.swipe): boolean`
  - `function bindSwipe(element: HTMLElement, onSwipe: () => void): () => void`（戻り値は解除関数）

判定（design.md 6.1、ADR-0021）：`downwardDistancePx = end.topPx − start.topPx`、`sidewaysDistancePx = end.leftPx − start.leftPx`。`downwardDistancePx ≥ minDistancePx` かつ `downwardDistancePx > |sidewaysDistancePx|` かつ `end.timeMs − start.timeMs ≤ maxDurationMs` のとき true。

- [ ] **失敗するテストを書く**

```ts
// src/adapters/input/swipeDetector.test.ts
const p = (left: number, top: number, time: number) => ({ leftPx: left, topPx: top, timeMs: time });
describe("isDownSwipe", () => {
  it("真下に 40px・100ms は成立", () => {
    expect(isDownSwipe(p(0, 60, 0), p(0, 100, 100))).toBe(true);
  });
  it("39px は不成立", () => {
    expect(isDownSwipe(p(0, 61, 0), p(0, 100, 100))).toBe(false);
  });
  it("真横に近い（横と下の移動量が同じ）は不成立", () => {
    expect(isDownSwipe(p(0, 50, 0), p(50, 100, 100))).toBe(false);
  });
  it("上方向は不成立", () => {
    expect(isDownSwipe(p(0, 100, 0), p(0, 0, 100))).toBe(false);
  });
  it("700ms は成立、701ms は不成立", () => {
    expect(isDownSwipe(p(0, 0, 0), p(0, 100, 700))).toBe(true);
    expect(isDownSwipe(p(0, 0, 0), p(0, 100, 701))).toBe(false);
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **`swipeDetector.ts` を実装し、テストが通ることを確認する**

- [ ] **`pointerBinding.ts` を実装する**（design.md 6.2）：`pointerdown` は `button === 0` かつ記録中の指がないときだけ記録し `setPointerCapture`。記録中の指と違う `pointerId` は無視。`pointerup` で判定、`pointercancel` で記録を捨てる。`contextmenu` は `preventDefault`。Pointer Events の `clientX`・`clientY`・`timeStamp` を `PointerSample` に詰め替えるのはこのファイルの仕事

- [ ] **`styles.css` を書く**（design.md 6.3）：ゲーム用 Canvas に `touch-action: none`、`html, body` に `overscroll-behavior: none; overflow: hidden; margin: 0; height: 100%`、ゲーム全体に `user-select: none; -webkit-user-select: none; -webkit-touch-callout: none`

- [ ] **実機で確認する**（このタスクでは仮の画面として、全画面の Canvas とスワイプ回数の表示だけを `App.tsx` に置く）：PC のマウスで下へ払うと回数が増える／横・上に払っても増えない／iPhone と Android で下スワイプしてもページがスクロール・ズーム・更新されない／2 本指で触っても 2 回数えない

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: 下スワイプの判定とスクロール防止を追加`）

---

### Task: ドット絵キャンバスと素材の読み込み（T-pixel）

**Files：**

- Create：`src/adapters/scene/pixelCanvas.ts`、`src/drivers/render/palette.ts`、`src/drivers/render/sprites.ts`、`src/drivers/render/renderer.ts`、`public/assets/.gitkeep`
- Modify：`src/adapters/presentationTuning.ts`（`baseHeightDots: 320` を追加）、`CREDITS.md`（T-setup で作った表にパレットを追記）
- Test：`src/adapters/scene/pixelCanvas.test.ts`

**Interfaces：**

- Produces（アダプター層 `src/adapters/scene/pixelCanvas.ts`）：
  - `interface ViewportSize { cssWidth: number; cssHeight: number; dpr: number }`
  - `interface PixelLayout { scale: number; widthDots: number; heightDots: number }`
  - `function computePixelLayout(viewport: ViewportSize, baseHeightDots = PRESENTATION_TUNING.baseHeightDots): PixelLayout`
  - `function dotToCssPx(dots: number, layout: PixelLayout, dpr: number): number`（作業用キャンバスのドット座標 → CSS ピクセル。`dots × scale ÷ dpr`。先端の高さ表示の位置合わせに使う）
- Produces（ドライバー層 `src/drivers/render/`）：
  - `const PALETTE: readonly string[]`（32 色の `#rrggbb`）、`const COLORS`（`skyTop`・`skyBottom`・`spaceTop`・`spaceBottom`・`stemLight`・`stemDark`・`water`・`text` などの名前 → PALETTE の色）
  - `type SpriteId = "character" | "pot" | "leaf" | "flower" | \`icon-${ItemId}\``
  - `interface SpriteDefinition { imagePath: string; frameWidthDots: number; frameHeightDots: number; frameCount: number; framesPerSecond: number; fallbackColor: string }`、`const SPRITE_DEFINITIONS: Record<SpriteId, SpriteDefinition>`
  - `interface SpritePlacement { spriteId: SpriteId; frameIndex: number; leftDots: number; topDots: number }`
  - `interface SpriteAtlas { draw(ctx: CanvasRenderingContext2D, placement: SpritePlacement): void }`、`function loadSprites(definitions = SPRITE_DEFINITIONS): Promise<SpriteAtlas>`（読み込めない画像は `fallbackColor` の四角で描く）
  - `interface Renderer { resize(viewport: ViewportSize): PixelLayout; beginFrame(): CanvasRenderingContext2D; endFrame(): void }`、`function createRenderer(displayCanvas: HTMLCanvasElement): Renderer`（`beginFrame` は作業用キャンバスの ctx を返し、`endFrame` で表示用 Canvas に整数倍で写す）

計算（design.md 7.0）：`physicalWidth = round(cssWidth × dpr)`、`physicalHeight = round(cssHeight × dpr)`、`scale = max(1, floor(physicalHeight / baseHeightDots))`、`widthDots = ceil(physicalWidth / scale)`、`heightDots = ceil(physicalHeight / scale)`。

素材の大きさ（design.md 7.6）：character 24×24（4 コマ、毎秒 6 コマ）、pot 32×24、leaf 16×16（節目の数だけ横に並べ、コマで選ぶ）、flower 16×16（同じ）、icon-* 16×16。

- [ ] **失敗するテストを書く**

```ts
// src/adapters/scene/pixelCanvas.test.ts
const vp = (w: number, h: number, d: number) => ({ cssWidth: w, cssHeight: h, dpr: d });
describe("computePixelLayout", () => {
  it("iPhone 縦（390×844, dpr3）", () => {
    expect(computePixelLayout(vp(390, 844, 3))).toEqual({
      scale: 7,
      widthDots: 168,
      heightDots: 362,
    });
  });
  it("PC（1280×720, dpr1）", () => {
    expect(computePixelLayout(vp(1280, 720, 1))).toEqual({
      scale: 2,
      widthDots: 640,
      heightDots: 360,
    });
  });
  it("dpr 1.5 でも倍率は整数", () => {
    const l = computePixelLayout(vp(1000, 700, 1.5));
    expect(Number.isInteger(l.scale)).toBe(true);
  });
  it("どのサイズでも画面を隙間なく覆う", () => {
    for (const [w, h, d] of [
      [390, 844, 3],
      [1000, 700, 1.5],
      [333, 777, 2],
      [1, 1, 1],
    ] as const) {
      const l = computePixelLayout(vp(w, h, d));
      expect(l.widthDots * l.scale).toBeGreaterThanOrEqual(Math.round(w * d));
      expect(l.heightDots * l.scale).toBeGreaterThanOrEqual(Math.round(h * d));
    }
  });
  it("縦が 320 未満の小さい画面は倍率 1", () => {
    expect(computePixelLayout(vp(300, 200, 1))).toEqual({
      scale: 1,
      widthDots: 300,
      heightDots: 200,
    });
  });
  it("ドット座標を CSS ピクセルに直す", () => {
    const l = computePixelLayout(vp(390, 844, 3));
    expect(dotToCssPx(30, l, 3)).toBeCloseTo(70);
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **`pixelCanvas.ts` を実装し、テストが通ることを確認する**

- [ ] **`palette.ts`・`sprites.ts`・`renderer.ts` を実装する**。パレットは 32 色の公開パレットを 1 つ選び、出典を `CREDITS.md` に書く。`renderer` は表示用 Canvas の CSS に `image-rendering: pixelated` を付け、写すときに `imageSmoothingEnabled = false` にする

- [ ] **`CREDITS.md` にパレットを追記する**：T-setup で作った表（素材／種類（生成 AI・フリー素材・フォント・パレット）／出どころ（サービス名または URL）／ライセンス／クレジット表記の要不要）に 1 行足す

- [ ] **実機で確認する**：仮の App で、作業用キャンバスにパレットの色の帯と仮スプライト（四角）を描く／ウィンドウサイズを変えても、スマホを回転しても、ドットがにじまず黒い帯が出ない

**PR の分け方（例）：** ① `pixelCanvas.ts` とテスト ② `palette.ts`・`sprites.ts` ③ `renderer.ts` と仮の App での確認

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: ドット絵用の作業キャンバスと素材の読み込みを追加`）

---

### Task: 場面の描画（T-scene）

**Files：**

- Create：`src/adapters/scene/viewState.ts`、`src/adapters/scene/camera.ts`、`src/adapters/scene/plantShape.ts`、`src/drivers/render/background.ts`、`src/drivers/render/drawPlant.ts`、`src/drivers/render/character.ts`、`src/drivers/render/effects.ts`、`src/drivers/render/drawScene.ts`
- Modify：`src/adapters/presentationTuning.ts`（`view`・`camera`・`stem`・`plant` を追加）、`src/drivers/driverTuning.ts`（`scene` を追加）
- Test：`src/adapters/scene/viewState.test.ts`、`src/adapters/scene/camera.test.ts`、`src/adapters/scene/plantShape.test.ts`

**Interfaces：**

- Consumes：T-stages（`milestoneIndexAt`・`heightToWorldDots`・`worldDotsToHeight`・`backgroundBlend`）、T-pixel（`PixelLayout`・`SpriteAtlas`・`COLORS`）、T-actions（`SwipeResult`）
- Produces（アダプター層 `src/adapters/scene/`）：
  - `interface CritEffect { grown: number; ageSec: number }`、`interface ViewState { visualHeight: number; effects: CritEffect[]; elapsedSec: number }`
  - `function createViewState(height: number): ViewState`
  - `function updateView(view: ViewState, actualHeight: number, dtSec: number): void`（`visualHeight += (actualHeight − visualHeight) × (1 − e^(−followRatePerSec × dt))`。差が `snapDistance` 未満なら一致させる。effects の `ageSec` を進め、`critEffectDurationSec` を超えたものを消す）
  - `function addCritEffect(view: ViewState, grown: number): void`（最大 `maxCritEffects` 件。超えたら古いものから消す）
  - `interface Camera { mode: "single" | "split"; rootRegionHeightDots: number; tipScreenTopDots: number; tipWorldDots: number }`、`function computeCamera(tipWorldDots: number, canvasHeightDots: number): Camera`
  - `function stemHorizontalOffsetDots(worldDot: number): number`（茎の蛇行。同じ入力なら同じ整数を返す。範囲 `±stem.amplitudeDots`、周期 `stem.wavelengthDots`。design.md 7.3）
  - `function leafAt(worldDot: number): { side: -1 | 1; variant: number } | null`（`leafSpacingDots` ごとに葉を置く。variant は `milestoneIndexAt(worldDotsToHeight(worldDot))`）
  - `function flowerAt(worldDot: number): { side: -1 | 1; variant: number } | null`（`flowerSpacingDots` ごとに花を置く。葉と重ならないよう `flowerOffsetDots` ずらし、`worldDot % flowerSpacingDots === flowerOffsetDots` の位置に置く。variant は葉と同じ求め方）
  - `function tipDotPosition(camera: Camera, canvasWidthDots: number): { leftDots: number; topDots: number }`（先端の作業用キャンバス上の位置。`leftDots` は `floor(canvasWidthDots / 2) + stemHorizontalOffsetDots(camera.tipWorldDots の整数部)`、`topDots` は `camera.tipScreenTopDots`。先端の高さ表示に使う）
- Produces（ドライバー層 `src/drivers/render/drawScene.ts`）：
  - `interface SceneFrame { layout: PixelLayout; state: Readonly<GameState>; view: Readonly<ViewState>; sprites: SpriteAtlas }`
  - `function drawScene(ctx: CanvasRenderingContext2D, frame: SceneFrame): void`（状態は読むだけ）

調整値（初期値）：

- `PRESENTATION_TUNING` に足すもの：`view: { followRatePerSec: 12, snapDistance: 0.01, critEffectDurationSec: 1, maxCritEffects: 10 }`、`camera: { rootRegionRatio: 0.25, tipFixedRatio: 1 / 3 }`、`stem: { amplitudeDots: 8, wavelengthDots: 96 }`、`plant: { leafSpacingDots: 16, flowerSpacingDots: 64, flowerOffsetDots: 8 }`
- `DRIVER_TUNING` に足すもの：`scene: { maxBackgroundParticles: 40, maxWaterDrops: 12 }`

カメラ（design.md 7.2）：`rootRegionHeightDots = round(canvasHeightDots × rootRegionRatio)`、根元の地面は `canvasHeightDots − rootRegionHeightDots` の高さに置く。先端の画面位置 `canvasHeightDots − rootRegionHeightDots − tipWorldDots` が `canvasHeightDots × tipFixedRatio` 以上なら `single`（そのまま描き、`tipScreenTopDots` はその位置を整数に丸めた値）、それより上に行くなら `split`（`tipScreenTopDots = round(canvasHeightDots × tipFixedRatio)` に固定し、根元の領域と先端の領域を分けて描く）。

- [ ] **失敗するテストを書く**

```ts
// src/adapters/scene/viewState.test.ts
describe("viewState", () => {
  it("見た目の高さは実際の高さに近づき、追い越さない", () => {
    const v = createViewState(0);
    updateView(v, 10, 1 / 60);
    expect(v.visualHeight).toBeGreaterThan(0);
    expect(v.visualHeight).toBeLessThan(10);
    for (let i = 0; i < 600; i++) updateView(v, 10, 1 / 60);
    expect(v.visualHeight).toBe(10);
  });
  it("急成長の演出は 1 秒で消え、10 件を超えない", () => {
    const v = createViewState(0);
    for (let i = 0; i < 15; i++) addCritEffect(v, 10);
    expect(v.effects).toHaveLength(10);
    updateView(v, 0, 1.01);
    expect(v.effects).toHaveLength(0);
  });
});
```

```ts
// src/adapters/scene/camera.test.ts
describe("camera", () => {
  it("低いうちは single", () => {
    expect(computeCamera(10, 360).mode).toBe("single");
  });
  it("先端が上から 1/3 を超えたら split で先端の位置は固定", () => {
    const c = computeCamera(1_000, 360);
    expect(c.mode).toBe("split");
    expect(c.tipScreenTopDots).toBe(120);
    expect(c.rootRegionHeightDots).toBe(90);
  });
  it("先端の位置は蛇行に沿って横にずれる", () => {
    const c = computeCamera(1_000, 360);
    expect(tipDotPosition(c, 168)).toEqual({
      leftDots: 84 + stemHorizontalOffsetDots(1_000),
      topDots: 120,
    });
  });
});
```

```ts
// src/adapters/scene/plantShape.test.ts
describe("plantShape", () => {
  const { amplitudeDots, wavelengthDots } = PRESENTATION_TUNING.stem;
  it("茎の蛇行は同じ入力で同じ値、範囲は ±幅、整数", () => {
    for (const w of [0, 17, 12_345, 9.9e9]) {
      const x = stemHorizontalOffsetDots(w);
      expect(stemHorizontalOffsetDots(w)).toBe(x);
      expect(Number.isInteger(x)).toBe(true);
      expect(Math.abs(x)).toBeLessThanOrEqual(amplitudeDots);
    }
  });
  it("1 周期の中で左右の端まで振れる（はっきり蛇行する）", () => {
    const xs = Array.from({ length: wavelengthDots }, (_, i) => stemHorizontalOffsetDots(i));
    expect(Math.max(...xs)).toBe(amplitudeDots);
    expect(Math.min(...xs)).toBe(-amplitudeDots);
  });
  it("葉は 16 ドットごと", () => {
    expect(leafAt(16)).not.toBeNull();
    expect(leafAt(17)).toBeNull();
  });
  it("花は 64 ドットごとで、葉と重ならない", () => {
    expect(flowerAt(72)).not.toBeNull();
    expect(flowerAt(64)).toBeNull();
    expect(leafAt(72)).toBeNull();
  });
  it("葉の見た目は、その位置の高さの節目で決まる", () => {
    const dot = Math.ceil(heightToWorldDots(60) / 16) * 16; // 50m の節目を越えた位置
    expect(leafAt(dot)!.variant).toBe(milestoneIndexAt(worldDotsToHeight(dot)));
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **アダプター層の `viewState.ts`・`camera.ts`・`plantShape.ts` を実装し、テストが通ることを確認する**

- [ ] **ドライバー層の描画部分を実装する**（計算はアダプター層の関数を呼ぶだけにし、ここに計算を書かない）：
  - `background.ts`：`backgroundBlend` に従い、パレットの色を帯状に並べたグラデーションで描く。雲（sky）・星（space）は `maxBackgroundParticles` 個の配列を使い回す
  - `drawPlant.ts`：見えている範囲だけ、2〜3 ドット幅の茎を `stemHorizontalOffsetDots` で 1 ドットずつ描く。隣り合う行で横位置が 2 ドット以上ずれるときは間を埋める。`leafAt` の位置に leaf スプライト、`flowerAt` の位置に flower スプライトを、蛇行した茎の横位置に合わせて描く。節目の数がスプライトのコマ数を超えたら、最後のコマを使い続ける（design.md 5.4）
  - `character.ts`：植木鉢の横にキャラをコマ送りし、ジョウロの先から 1〜2 ドットの水滴（`maxWaterDrops` 粒を使い回す）を落とす
  - `effects.ts`：先端付近に光の粒と `+〇〇m` の文字を描く（文字は作業用キャンバスにドット風に描くか、React 側に出すかは実装する人が選ぶ。先端の高さ表示と重ならない位置にする）
  - `drawScene.ts`：`split` のときは根元の領域の上端を、葉・雲・星の層で覆って境目を目立たなくする

- [ ] **実機で確認する**：仮の App で、スワイプすると茎が短いアニメーションで伸びる／茎が左右に蛇行し、伸びると先端が左右に動く／高くなると先端を追いかけ、植木鉢とキャラは画面下に映り続ける／高さを `1_000`、`1_000_000` に書き換えると背景がなめらかに切り替わる／急成長の演出が控えめ

**PR の分け方（例）：** ① `viewState.ts` とテスト ② `camera.ts` とテスト ③ `plantShape.ts` とテスト ④ `background.ts` ⑤ `drawPlant.ts` ⑥ `character.ts`・`effects.ts` ⑦ `drawScene.ts` と仮の App でのつなぎ込み

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: 植物・背景・キャラの場面を描画`）

---

### Task: ゲームループと全体の接続（T-app）

`App.tsx` に仕事を集めない（development.md 3.2）。組み立てを次のように分ける。

| ファイル                                  | 仕事（一言）                                                                                                        |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `src/main.tsx`                            | 本物の部品（`localStorage`・`document`・`window`・`defaultRng`）を用意して `createGameSession` に渡し、`App` を描く |
| `src/drivers/gameSession.ts`              | 保存データからゲームを始め、操作（スワイプ・購入・受け取り）のたびに状態の変更を知らせ、必要なら保存する            |
| `src/drivers/loop.ts`                     | requestAnimationFrame で毎フレーム関数を呼ぶ                                                                        |
| `src/drivers/ui/useGameLoop.ts`           | 毎フレーム「時間を進める → 見た目を更新する → 描く → 先端の高さ表示を動かす」                                       |
| `src/adapters/scene/tipLabelPlacement.ts` | 先端の高さ表示をどこに置くかを計算する                                                                              |
| `src/drivers/ui/TipLabel.tsx`             | 先端の高さの数字を表示する                                                                                          |
| `src/drivers/ui/App.tsx`                  | 画面の部品を並べる                                                                                                  |

**Files：**

- Create：`src/drivers/loop.ts`、`src/drivers/gameSession.ts`、`src/drivers/ui/useGameLoop.ts`、`src/adapters/scene/tipLabelPlacement.ts`、`src/drivers/ui/TipLabel.tsx`
- Modify：`src/drivers/ui/App.tsx`、`src/main.tsx`、`src/drivers/driverTuning.ts`（`loop: { maxDtSec: 0.25 }`・`autosaveIntervalMs: 10_000` を追加）、`src/adapters/presentationTuning.ts`（`tipLabel: { gapPx: 8 }` を追加）
- Test：`src/drivers/loop.test.ts`、`src/drivers/gameSession.test.ts`、`src/adapters/scene/tipLabelPlacement.test.ts`、`src/drivers/ui/TipLabel.test.tsx`

**Interfaces：**

- Consumes：これまでのすべてのタスク
- Produces：
  - `function clampDt(dtMs: number, maxDtSec = DRIVER_TUNING.loop.maxDtSec): number`（秒。負の値は 0）
  - `function startLoop(onFrame: (dtSec: number) => void): () => void`（requestAnimationFrame を回し、停止関数を返す）
  - `interface GameSessionDependencies { storage: Pick<Storage, "getItem" | "setItem">; rng: Rng; documentEvents: VisibilitySource; windowEvents: EventTarget; nowMs: () => number }`
  - `interface GameSession { store: GameStore; swipe(): SwipeResult; buy(itemId: ItemId): void; claimMission(missionId: string): number; stop(): void }`、`function createGameSession(dependencies: GameSessionDependencies): GameSession`（起動時に読み込み、自動保存を始める。`buy`・`claimMission` の直後にも保存する。保存に失敗したら `console.warn` を出す）
  - `interface GameLoopOptions { session: GameSession; canvasRef: RefObject<HTMLCanvasElement>; tipLabelRef: RefObject<HTMLDivElement>; getSceneWidthPx: () => number }`、`function useGameLoop(options: GameLoopOptions): { visualHeight: number }`（`visualHeight` は `DRIVER_TUNING.uiRefreshMs` ごとに更新する）
  - `interface TipLabelPlacementInput { tipLeftPx: number; tipTopPx: number; labelWidthPx: number; sceneWidthPx: number; gapPx: number }`、`function placeTipLabel(input: TipLabelPlacementInput): { leftPx: number; topPx: number }`（先端の右に置き、`sceneWidthPx` からはみ出すなら左に置く。`leftPx` は 0 未満にしない）
  - `function TipLabel(props: { plantHeight: number; ref: Ref<HTMLDivElement> }): JSX.Element`（`formatNumber(plantHeight) + "m"` を表示する。`pointer-events: none` をインラインの style で付ける。位置は props では受け取らず、`useGameLoop` が ref の `style.transform` を直接書き換える。design.md 8.6）

`useGameLoop` の毎フレームの流れ：`tick(state, dt, document.visibilityState === "visible")` → `updateView` → `drawScene` → `store.markChanged()` → 先端の高さ表示の位置合わせ（`computeCamera` → `tipDotPosition` → `dotToCssPx` → `placeTipLabel` → ref の `style.transform`）。このタスクでは `getSceneWidthPx` はウィンドウの幅を返す（パネルの幅を除くのは T-ui-shop で行う）。スワイプは `bindSwipe` で `session.swipe()` を呼び、急成長なら `addCritEffect`。

- [ ] **失敗するテストを書く**

```ts
// src/drivers/loop.test.ts
describe("clampDt", () => {
  it("16ms は 0.016 秒", () => {
    expect(clampDt(16)).toBeCloseTo(0.016);
  });
  it("タブを 10 分隠して戻っても 0.25 秒で切る", () => {
    expect(clampDt(600_000)).toBe(0.25);
  });
  it("負の値は 0", () => {
    expect(clampDt(-5)).toBe(0);
  });
});
```

```ts
// src/drivers/gameSession.test.ts
const fakeDependencies = (savedText: string | null = null) => ({
  storage: { getItem: () => savedText, setItem: vi.fn() },
  rng: fixedRng(0.99),
  documentEvents: Object.assign(new EventTarget(), {
    visibilityState: "visible" as DocumentVisibilityState,
  }),
  windowEvents: new EventTarget(),
  nowMs: () => 0,
});
describe("gameSession", () => {
  it("保存データがなければ初期状態で始まる", () => {
    const session = createGameSession(fakeDependencies());
    expect(session.store.getState().height).toBe(0);
    session.stop();
  });
  it("スワイプすると伸びて、変更が知らされる", () => {
    const session = createGameSession(fakeDependencies());
    const v = session.store.getVersion();
    session.swipe();
    expect(session.store.getState().height).toBe(1);
    expect(session.store.getVersion()).toBe(v + 1);
    session.stop();
  });
  it("買ったらすぐ保存する", () => {
    const deps = fakeDependencies();
    const session = createGameSession(deps);
    session.store.getState().coins = 100;
    session.buy("sprinkler");
    expect(deps.storage.setItem).toHaveBeenCalled();
    session.stop();
  });
});
```

```ts
// src/adapters/scene/tipLabelPlacement.test.ts
const input = (tipLeftPx: number, labelWidthPx: number, sceneWidthPx: number) => ({
  tipLeftPx,
  tipTopPx: 200,
  labelWidthPx,
  sceneWidthPx,
  gapPx: 8,
});
describe("placeTipLabel", () => {
  it("ふだんは先端の右に置く", () => {
    expect(placeTipLabel(input(100, 60, 400))).toEqual({ leftPx: 108, topPx: 200 });
  });
  it("右にはみ出すなら左に置く", () => {
    expect(placeTipLabel(input(360, 60, 400))).toEqual({ leftPx: 292, topPx: 200 });
  });
  it("左にも入りきらなければ 0 に寄せる", () => {
    expect(placeTipLabel(input(30, 60, 80)).leftPx).toBe(0);
  });
});
```

```tsx
// src/drivers/ui/TipLabel.test.tsx
describe("TipLabel", () => {
  it("高さを数値の表示形式で出し、スワイプを妨げない", () => {
    render(<TipLabel plantHeight={1234} ref={null} />);
    const el = screen.getByText("1.23Km");
    expect(el).toHaveStyle({ pointerEvents: "none" });
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **上の表のとおりに実装し、`App.tsx`・`main.tsx` をつなぐ**

- [ ] **テストが通ることを確認する**：`vp test`

- [ ] **実機で確認する**：スワイプで伸びてコインが増える／先端のそばに高さが表示され、先端が左右に動いてもついていき、画面の外に出ない／表示の上からスワイプしても伸びる／再読み込みしても続きから始まる／タブを 1 分隠して戻っても高さが飛ばない

**PR の分け方（例）：** ① `loop.ts` とテスト ② `gameSession.ts` とテスト ③ `useGameLoop.ts`・`App.tsx`・`main.tsx` のつなぎ込み ④ `tipLabelPlacement.ts`・`TipLabel.tsx` とテスト ⑤ 先端の高さ表示の位置合わせを `useGameLoop` につなぐ

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: ゲームループで全体をつなぐ`）

---

### Task: ステータス表示とショップ（T-ui-shop）

**Files：**

- Create：`src/drivers/ui/StatusBar.tsx`、`src/drivers/ui/ShopPanel.tsx`、`src/drivers/ui/PanelLayout.tsx`、`src/drivers/ui/ui.css`、`public/fonts/`（DotGothic16 の TTF とライセンス文）
- Modify：`src/drivers/ui/App.tsx`、`src/drivers/ui/useGameLoop.ts`（`getSceneWidthPx` でパネルの幅を除く）、`src/drivers/driverTuning.ts`（`layout: { wideLayoutMinWidthPx: 768 }` を追加）、`CREDITS.md`（フォントを追記）
- Test：`src/drivers/ui/ShopPanel.test.tsx`

**Interfaces：**

- Consumes：T-store（`GameSnapshot`・`formatNumber`・`useGameSnapshot`）、T-app（`GameSession`）
- Produces：
  - `function StatusBar(props: { snapshot: GameSnapshot }): JSX.Element`（高さ・コイン・毎秒成長量。画面上部に出す）
  - `function ShopPanel(props: { snapshot: GameSnapshot; onBuy: (itemId: ItemId) => void }): JSX.Element`（上限に達したアイテムは、値段の代わりに「MAX」と表示し、ボタンを押せなくする）
  - `function PanelLayout(props: { shop: ReactNode; missions: ReactNode; claimableMissionCount: number }): JSX.Element`（幅 `wideLayoutMinWidthPx` 以上は右側に常に表示、未満は下部のボタンで引き出す。どちらも畳める）

表示名（仮）：スワイプ用肥料／スプリンクラー／スプリンクラー用肥料／急成長の確率アップ／急成長の伸び幅アップ。

- [ ] **失敗するテストを書く**

```tsx
// src/drivers/ui/ShopPanel.test.tsx
describe("ShopPanel", () => {
  it("買えないアイテムのボタンは disabled", () => {
    const snap = toSnapshot(Object.assign(createInitialState(fixedRng(0)), { coins: 12 }));
    render(<ShopPanel snapshot={snap} onBuy={() => {}} />);
    expect(screen.getByRole("button", { name: /スワイプ用肥料/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /スプリンクラー用肥料/ })).toBeDisabled();
  });
  it("押すと onBuy にアイテム ID が渡る", async () => {
    const onBuy = vi.fn();
    const snap = toSnapshot(Object.assign(createInitialState(fixedRng(0)), { coins: 100 }));
    render(<ShopPanel snapshot={snap} onBuy={onBuy} />);
    await userEvent.click(screen.getByRole("button", { name: /^スプリンクラー(?!用)/ }));
    expect(onBuy).toHaveBeenCalledWith("sprinkler");
  });
  it("上限に達したアイテムは MAX と表示し、押せない", () => {
    const s = Object.assign(createInitialState(fixedRng(0)), { coins: 1e300 });
    s.items.critChance = 45;
    render(<ShopPanel snapshot={toSnapshot(s)} onBuy={() => {}} />);
    const button = screen.getByRole("button", { name: /急成長の確率アップ/ });
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("MAX");
  });
});
```

（`@testing-library/user-event` と、`toBeEnabled`・`toBeDisabled` を使えるようにする `@testing-library/jest-dom` は、T-setup で入れて `src/test/setup.ts` で登録したものを使う）

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **実装する**：パネルの上では `pointerdown` の伝播を止め、スワイプとして数えないようにする。パネルとボタンには `touch-action: manipulation` を付け、iOS でダブルタップしても拡大されないようにする。フォントは `@font-face` で読み込み、基準サイズの整数倍で使う。幅が `wideLayoutMinWidthPx` 以上でパネルを開いているときは、`getSceneWidthPx` がパネルを除いた幅を返すようにする（先端の高さ表示がパネルに重ならないように）

- [ ] **テストが通ることを確認する**

- [ ] **実機で確認する**：幅 360px のウィンドウでも高さ・コイン・毎秒成長量が読める／768px 以上で右側表示、未満で下から引き出し／畳むと場面が大きく映る／パネル上で下に払っても植物は伸びない／パネルをダブルタップしても拡大されない／先端の高さ表示がパネルに隠れない

**PR の分け方（例）：** ① `StatusBar.tsx` とフォント ② `ShopPanel.tsx` とテスト ③ `PanelLayout.tsx`・`ui.css` と `App.tsx`・`useGameLoop.ts` へのつなぎ込み

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: ステータス表示とショップを追加`）

---

### Task: 高さメーター（T-ui-meter）

spec.md REQ-VIEW-CAMERA の「画面の横に高さメーターがあり、今の高さと次の節目までの距離が分かる」を作る（design.md 8.7）。

**Files：**

- Create：`src/adapters/presenters/heightMeter.ts`、`src/drivers/ui/HeightMeter.tsx`
- Modify：`src/adapters/presenters/snapshot.ts`（`GameSnapshot` に `heightMeter` を追加）、`src/drivers/ui/App.tsx`
- Test：`src/adapters/presenters/heightMeter.test.ts`、`src/drivers/ui/HeightMeter.test.tsx`

**Interfaces：**

- Consumes：T-stages（`previousMilestone`・`nextMilestone`）、T-store（`GameSnapshot`・`formatNumber`）、T-ui-shop（`PanelLayout`。メーターをパネルに重ねないため）
- Produces：
  - `interface HeightMeterModel { progressRatio: number; nextMilestoneHeight: number; remainingHeight: number }`
  - `function toHeightMeter(height: number): HeightMeterModel`（`progressRatio = (height − previousMilestone) ÷ (nextMilestone − previousMilestone)`、0〜1。`remainingHeight = nextMilestone − height`）
  - `GameSnapshot` に `heightMeter: HeightMeterModel` を追加
  - `function HeightMeter(props: { meter: HeightMeterModel }): JSX.Element`（場面の右端に縦長のバーで進み具合を出し、そばに「次 `{次の節目}`m」「あと `{残り}`m」を表示する。`pointer-events: none`）

- [ ] **失敗するテストを書く**

```ts
// src/adapters/presenters/heightMeter.test.ts
describe("toHeightMeter", () => {
  it("最初の節目の手前", () => {
    expect(toHeightMeter(0)).toEqual({
      progressRatio: 0,
      nextMilestoneHeight: 10,
      remainingHeight: 10,
    });
  });
  it("節目と節目のまんなか", () => {
    expect(toHeightMeter(30)).toEqual({
      progressRatio: 0.5,
      nextMilestoneHeight: 50,
      remainingHeight: 20,
    });
  });
  it("節目ちょうどでは次の区間の 0 から始まる", () => {
    expect(toHeightMeter(50)).toEqual({
      progressRatio: 0,
      nextMilestoneHeight: 200,
      remainingHeight: 150,
    });
  });
});
```

```tsx
// src/drivers/ui/HeightMeter.test.tsx
describe("HeightMeter", () => {
  it("次の節目と残りの距離を表示し、スワイプを妨げない", () => {
    const { container } = render(
      <HeightMeter meter={{ progressRatio: 0.5, nextMilestoneHeight: 50, remainingHeight: 20 }} />,
    );
    expect(screen.getByText(/次 50m/)).toBeInTheDocument();
    expect(screen.getByText(/あと 20m/)).toBeInTheDocument();
    expect(container.firstElementChild).toHaveStyle({ pointerEvents: "none" });
  });
});
```

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **実装する**：バーの色はパレットの色を使い、点滅させない。スマホでは場面の右端、PC ではパネルの左に置く

- [ ] **テストが通ることを確認する**

- [ ] **実機で確認する**：伸びるとバーが増え、節目を越えると 0 に戻って次の節目が表示される／幅 360px でも先端の高さ表示・キャラと重ならない／メーターの上からスワイプしても伸びる

**PR の分け方（例）：** ① `heightMeter.ts` とテスト、`snapshot.ts` の変更 ② `HeightMeter.tsx` とテスト、`App.tsx` へのつなぎ込み

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: 次の節目までの高さメーターを追加`）

---

### Task: ミッション画面と受け取り（T-ui-missions）

**Files：**

- Create：`src/drivers/ui/MissionPanel.tsx`、`src/drivers/ui/CoinPopup.tsx`
- Modify：`src/adapters/presenters/snapshot.ts`（`countClaimableMissions` を追加）、`src/drivers/ui/App.tsx`
- Test：`src/adapters/presenters/snapshot.test.ts`、`src/drivers/ui/MissionPanel.test.tsx`

**Interfaces：**

- Consumes：T-store、T-app（`GameSession.claimMission`）、T-ui-shop（`PanelLayout` の `claimableMissionCount`）
- Produces：
  - `function countClaimableMissions(snapshot: GameSnapshot): number`（アダプター層。ブラウザを使わない計算なので、ドライバー層に置かない）
  - `function MissionPanel(props: { snapshot: GameSnapshot; onClaim: (missionId: string) => void }): JSX.Element`
  - `function CoinPopup(props: { amount: number; onDone: () => void }): JSX.Element`（`+〇〇 💰` を約 1 秒浮かせて消す）

説明文（仮）：totalHeight「合計で {target}m 伸ばす」／watchTime「{target/60} 分見守る」／swipeCount「{target} 回スワイプする」／sprinklerCount「スプリンクラーを {target} 台にする」。

- [ ] **失敗するテストを書く**

```ts
// src/adapters/presenters/snapshot.test.ts（追加）
describe("countClaimableMissions", () => {
  it("受け取れる件数を数える", () => {
    const s = createInitialState(fixedRng(0));
    forceProgress(s, s.missions[0]);
    forceProgress(s, s.missions[2]);
    updateMissionCompletion(s);
    expect(countClaimableMissions(toSnapshot(s))).toBe(2);
  });
});
```

```tsx
// src/drivers/ui/MissionPanel.test.tsx
describe("MissionPanel", () => {
  it("未達成には受け取るボタンがなく、達成済みにはある", () => {
    const s = createInitialState(fixedRng(0));
    forceProgress(s, s.missions[0]);
    updateMissionCompletion(s);
    render(<MissionPanel snapshot={toSnapshot(s)} onClaim={() => {}} />);
    expect(screen.getAllByRole("button", { name: /受け取る/ })).toHaveLength(1);
  });
  it("受け取るを押すと onClaim にミッション ID が渡る", async () => {
    const s = createInitialState(fixedRng(0));
    forceProgress(s, s.missions[0]);
    updateMissionCompletion(s);
    const onClaim = vi.fn();
    render(<MissionPanel snapshot={toSnapshot(s)} onClaim={onClaim} />);
    await userEvent.click(screen.getByRole("button", { name: /受け取る/ }));
    expect(onClaim).toHaveBeenCalledWith(s.missions[0].id);
  });
});
```

（`forceProgress` は T-missions で作った `src/domain/testHelpers.ts` のものを使う）

- [ ] **テストを実行し、失敗することを確認する**

- [ ] **実装する**：受け取るボタンは高さ 44px 以上。達成済みの枠は色を変える。バッジは件数の数字だけで、点滅させない。`onClaim` で `session.claimMission` → 受け取った額が 0 より大きければ `CoinPopup` を表示する（保存は `GameSession` が行う）

- [ ] **テストが通ることを確認する**

- [ ] **実機で確認する**：達成すると枠の色が変わり、パネルを畳んでいるとバッジが付く／タップでコインが増え、`+〇〇 💰` が出て、新しいミッションに入れ替わる／受け取らずに置いても植物は伸び続ける

**PR の分け方（例）：** ① `countClaimableMissions` とテスト ② `MissionPanel.tsx` とテスト ③ `CoinPopup.tsx` と `App.tsx` へのつなぎ込み（受け取り・バッジ）

- [ ] **コミットし、PR を出してマージする**（コミット例：`feat: ミッションの表示とタップでの報酬受け取りを追加`）

---

### Task: クレジット表示と最終確認（T-release）

**Files：**

- Create：`src/drivers/ui/Credits.tsx`、`docs/manual-checklist.md`
- Modify：`src/drivers/ui/App.tsx`（フッターなどからクレジットを開けるようにする）、`CREDITS.md`

**Interfaces：**

- Consumes：`CREDITS.md` の内容（ビルド時に読み込むか、同じ内容を `Credits.tsx` に持つかは実装する人が選ぶ）

- [ ] **ゲーム内のクレジット表示を作る**：クレジット表記が必要な素材・フォント・パレットを載せる。`CREDITS.md` の全素材について、リポジトリに置いてよいライセンスか（design.md 12.6）をもう一度確認する

- [ ] **`docs/manual-checklist.md` に手動確認の項目を書き、本番の URL で確認する**：
  - PC（Chrome・Edge・Safari・Firefox）でドラッグで払って伸びる
  - iPhone（Safari）・Android（Chrome）で下スワイプして伸び、ページが動かない
  - 2 本指・画面端からのスワイプ・パネル上のスワイプで誤って数えない
  - 回転・ウィンドウサイズ変更・dpr 1.5 の画面でドットがにじまない
  - 1 時間以上開いたままにして、開発者ツールのメモリが増え続けていない
  - 保存データを開発者ツールで壊して再読み込みしても、ゲームが止まらない
  - 開発者ツールのコンソールに CSP の違反が出ていない（出ていたら design.md 12.5 のとおり確認して直す）
  - レスポンスヘッダーに `_headers` の内容が付いている

- [ ] **ロールバックを一度試す**：Cloudflare のダッシュボードで 1 つ前のバージョンに戻し、本番の表示が戻ることを確認してから、最新のバージョンに戻す

- [ ] **見つかった不具合を直し、`vp check`・`vp test` と CI が通ることを確認する**

- [ ] **コミットし、PR を出してマージする**（コミット例：`chore: クレジット表示と手動確認の手順を追加`）

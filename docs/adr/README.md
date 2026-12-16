# ADR（Architecture Decision Records）

設計判断ごとに、背景・検討した選択肢・決定・理由・結果を 1 件ずつ記録する。spec.md・design.md・task.md には決まった内容だけを書き、「なぜそうしたか」「ほかに何を検討したか」はここに書く。

## 書き方

- 1 つの判断につき 1 ファイル。ファイル名は `<4 桁の番号>-<内容を表す英語>.md`
- 項目は「状態・決定日・背景・検討した選択肢・決定・理由・結果・関連」
- 決定を変えるときは、元の ADR を書き換えず、新しい ADR を作る。元の ADR の状態は「〇〇 に置き換え」にする

## 一覧

| ADR                                               | 判断                                                                         | 状態 |
| ------------------------------------------------- | ---------------------------------------------------------------------------- | ---- |
| [ADR-0001](0001-theme-growing-plant.md)           | ゲームの題材を「上スワイプで植物を伸ばす」にする                             | 承認 |
| [ADR-0002](0002-endless-growth-prestige-later.md) | 植物は終わりなく伸び続け、転生は発展ゴールにする                             | 承認 |
| [ADR-0003](0003-no-offline-progress-in-mvp.md)    | 画面を閉じていた間の進行は MVP に含めない                                    | 承認 |
| [ADR-0004](0004-mission-reward-tap-to-claim.md)   | ミッションの報酬はタップして受け取る                                         | 承認 |
| [ADR-0005](0005-rendering-react-canvas2d.md)      | 場面の描画を React（UI）＋Canvas 2D（場面）にする                            | 承認 |
| [ADR-0006](0006-camera-keep-pot-visible.md)       | 植木鉢とキャラを常に画面下に映す                                             | 承認 |
| [ADR-0007](0007-pixel-art-low-res-canvas.md)      | ドット絵は小さい作業用キャンバスに描いて整数倍に拡大する                     | 承認 |
| [ADR-0008](0008-assets-generative-ai-and-cc0.md)  | ドット絵素材は生成 AI を中心に作り、背景の小物は再配布可能なフリー素材も使う | 承認 |
| [ADR-0009](0009-runtime-node-26.md)               | Node.js は 26 系を使う                                                       | 承認 |
| [ADR-0010](0010-package-manager-pnpm.md)          | パッケージ管理に pnpm を使う                                                 | 承認 |
| [ADR-0011](0011-toolchain-vite-plus.md)           | ビルド・テスト・Lint のツールに Vite+ を使う                                 | 承認 |
| [ADR-0012](0012-hosting-cloudflare-workers.md)    | 公開先を Cloudflare Workers（静的ファイルの配信）にする                      | 承認 |
| [ADR-0013](0013-public-repository.md)             | リポジトリを公開する                                                         | 承認 |
| [ADR-0014](0014-dev-ops-scope.md)                 | 開発・運用の範囲を「現場に近い運用の基本形」にする                           | 承認 |
| [ADR-0015](0015-stem-meander-and-tip-label.md)    | 茎を蛇行させ、先端に今の高さを表示する                                       | 承認 |
| [ADR-0016](0016-clean-architecture-layers.md)     | クリーンアーキテクチャの 4 つの層でディレクトリを分ける                      | 承認 |
| [ADR-0017](0017-small-pull-requests.md)           | PR の変更行数を最大 200 行にし、CI で確かめる                                | 承認 |
| [ADR-0018](0018-merge-commit.md)                  | PR は merge commit でマージする                                              | 承認 |
| [ADR-0019](0019-one-pull-request-per-request.md)  | AI エージェントは 1 回の依頼で PR を 1 つだけ出す                            | 承認 |
| [ADR-0020](0020-no-agent-signature.md)            | コミットと PR に AI エージェントの署名を付けない                             | 承認 |
| [ADR-0021](0021-down-swipe.md)                    | 植物を伸ばす操作を下スワイプにする（ADR-0001 の向きを置き換え）              | 承認 |

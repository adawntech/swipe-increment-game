# Swipe Increment Game（仮称）

上にスワイプすると植木鉢の植物が伸びていく、放置ゲーム（インクリメンタルゲーム）です。伸びた距離でコインを稼ぎ、肥料やスプリンクラーを買うと、自動でも伸びるようになります。PC とスマホのブラウザで遊べます。

## 開発

必要なもの：Node.js 26 系（`.nvmrc`）、pnpm

```sh
pnpm install       # 依存パッケージを入れる
pnpm exec vp dev   # 開発サーバーを起動する
pnpm exec vp test  # テスト
pnpm exec vp check # 整形・Lint・型チェック
pnpm exec vp build # ビルド（dist/ に出力）
```

Vite+ をグローバルに入れている場合は、`pnpm exec` を省いて `vp dev` のように書けます。

## ドキュメント

- [docs/spec.md](docs/spec.md)：要件
- [docs/design.md](docs/design.md)：設計
- [docs/development.md](docs/development.md)：開発の進め方（設計原則・コーディング規約・テスト・PR）
- [docs/task.md](docs/task.md)：実装のタスク
- [docs/adr/](docs/adr/)：設計判断の記録

素材のクレジットは [CREDITS.md](CREDITS.md)、脆弱性の報告方法は [SECURITY.md](SECURITY.md) にあります。

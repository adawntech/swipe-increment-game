// UI テストの共通設定。テスト関数を vite-plus/test から読み込む（グローバルに置かない）ので、
// Testing Library の自動の後片付けと jest-dom の判定の登録は、ここで行う
import { afterEach, expect } from "vite-plus/test";
import { cleanup } from "@testing-library/react";
import * as matchers from "@testing-library/jest-dom/matchers";

expect.extend(matchers);
afterEach(() => {
  cleanup(); // 前のテストで描いた画面を消す
});

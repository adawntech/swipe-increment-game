import { describe, it, expect } from "vite-plus/test";

describe("smoke", () => {
  it("テスト環境が動く", () => {
    expect(1 + 1).toBe(2);
  });
});

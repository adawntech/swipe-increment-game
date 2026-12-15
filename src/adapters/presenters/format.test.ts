import { describe, it, expect } from "vite-plus/test";
import { formatNumber } from "./format.ts";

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
    [4.56e9, "4.56B"],
    [1.5e33, "1.50Dc"],
    [9.999e35, "999Dc"],
    [1e36, "1.00e36"],
    [1.234e36, "1.23e36"],
    [NaN, "0"],
    [Infinity, "∞"],
  ])("%s → %s", (n, s) => {
    expect(formatNumber(n)).toBe(s);
  });
  it("小数の誤差で 1 つ下の値にならない", () => {
    for (const n of [1.23e6, 2.01e9, 3.3e12, 5.7e15, 1.15e18]) {
      const digits = String(Math.round(n / 10 ** Math.floor(Math.log10(n) - 2)));
      expect(formatNumber(n).replace(".", "")).toContain(digits);
    }
  });
});

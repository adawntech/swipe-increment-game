import { describe, it, expect } from "vite-plus/test";
import { milestoneIndexAt, nextMilestone, previousMilestone, stageAt } from "./stages.ts";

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
    expect(milestoneIndexAt(4_999_999)).toBe(7);
    expect(milestoneIndexAt(5_000_000)).toBe(8);
    expect(milestoneIndexAt(5e11)).toBe(13);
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
    expect(nextMilestone(5_000_000)).toBe(50_000_000);
  });
});

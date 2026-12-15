// 節目とステージ（design.md 5.4）。何 m を何ドットで描くかは見た目の決まりなので、ここには置かない（ADR-0016）

export type StageId = "sky" | "space" | "stage3";

/** 低い順に並べる。stageAt は後ろから探す */
export const STAGES: readonly { id: StageId; fromHeight: number }[] = [
  { id: "sky", fromHeight: 0 },
  { id: "space", fromHeight: 1_000 },
  { id: "stage3", fromHeight: 1_000_000 },
];

/** 節目の高さ。表の最後から先は 10 倍ごとに続く */
export const MILESTONES: readonly number[] = [10, 50, 200, 1_000, 5_000, 50_000, 500_000];

const LAST_LISTED_MILESTONE = MILESTONES[MILESTONES.length - 1];

export function stageAt(height: number): StageId {
  return STAGES.findLast((stage) => height >= stage.fromHeight)?.id ?? STAGES[0].id;
}

/** index 番目（1 から数える）の節目の高さ。0 番目は 0m */
function milestoneHeight(index: number): number {
  if (index === 0) {
    return 0;
  }
  if (index <= MILESTONES.length) {
    return MILESTONES[index - 1];
  }
  return LAST_LISTED_MILESTONE * 10 ** (index - MILESTONES.length);
}

/** どの節目まで到達したか（到達した節目の数）。最初の節目の手前では 0 */
export function milestoneIndexAt(height: number): number {
  if (height < LAST_LISTED_MILESTONE) {
    return MILESTONES.filter((milestone) => height >= milestone).length;
  }
  // 表より先は対数で見当をつけ、小数の誤差で境目がずれないよう前後の節目と比べて直す
  let index = MILESTONES.length + Math.floor(Math.log10(height / LAST_LISTED_MILESTONE));
  if (milestoneHeight(index + 1) <= height) {
    index += 1;
  }
  if (milestoneHeight(index) > height) {
    index -= 1;
  }
  return index;
}

/** 到達済みの節目のうち一番高いもの。最初の節目の手前では 0 */
export function previousMilestone(height: number): number {
  return milestoneHeight(milestoneIndexAt(height));
}

export function nextMilestone(height: number): number {
  return milestoneHeight(milestoneIndexAt(height) + 1);
}

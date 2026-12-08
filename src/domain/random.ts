// 乱数。ゲームのルールは Rng を引数で受け取り、Math.random を直接呼ばない（development.md 1.1）

/** 0 以上 1 未満の数を返す関数 */
export type Rng = () => number;

/** 本番で使う乱数。Math.random を呼んでよいのはここだけ */
export const defaultRng: Rng = () => Math.random();

/** テスト用。渡した値を順に返し、尽きたら最後の値を返し続ける */
export function fixedRng(...values: number[]): Rng {
  let nextIndex = 0;
  return () => {
    const value = values[Math.min(nextIndex, values.length - 1)];
    nextIndex += 1;
    return value;
  };
}

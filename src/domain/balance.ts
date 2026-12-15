// ゲームのルールの調整値（design.md 5.2）。見た目・入力・ブラウザ側の調整値は置かない（development.md 3.6）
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
  // ミッションの目標値と報酬（design.md 5.3）。serial は 1 増やす前の missionSerial
  mission: {
    slotCount: 3,
    /** 目標値を growthRate 倍にする間隔（serial いくつごとか） */
    serialsPerStep: 3,
    totalHeight: { baseTarget: 50, growthRate: 1.5, rewardPerTarget: 0.5 },
    watchTime: {
      baseMinutes: 3,
      minutesPerSerial: 1,
      maxMinutes: 30,
      rewardSeconds: 60,
      rewardBase: 20,
    },
    swipeCount: { baseTarget: 30, growthRate: 1.2, rewardPerTarget: 2, rewardSeconds: 10 },
    sprinklerCount: { rewardPerPrice: 0.5 },
  },
} as const;

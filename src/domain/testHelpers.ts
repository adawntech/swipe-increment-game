// テスト専用。ミッションの進み具合を目標以上にする。
// grow はコインも増やし「達成しても報酬はまだ入らない」ことを確かめられなくなるので使わない
import type { GameState, Mission } from "./state.ts";

export function forceProgress(state: GameState, mission: Mission): void {
  const reached = mission.baseline + mission.target;
  switch (mission.kind) {
    case "totalHeight":
      state.height = reached;
      return;
    case "watchTime":
      state.statistics.totalWatchSeconds = reached;
      return;
    case "swipeCount":
      state.statistics.totalSwipes = reached;
      return;
    case "sprinklerCount":
      state.items.sprinkler = reached;
  }
}

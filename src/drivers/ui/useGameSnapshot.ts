// ストアの version を一定間隔で確かめ、変わっていたら表示用の値を作り直す
import { useEffect, useRef, useState } from "react";
import { toSnapshot, type GameSnapshot } from "../../adapters/presenters/snapshot.ts";
import type { GameStore } from "../../adapters/presenters/store.ts";

export function useGameSnapshot(store: GameStore, refreshMs: number): GameSnapshot {
  const [snapshot, setSnapshot] = useState(() => toSnapshot(store.getState()));
  const shownVersion = useRef(store.getVersion());
  useEffect(() => {
    const timerId = setInterval(() => {
      const version = store.getVersion();
      if (version !== shownVersion.current) {
        shownVersion.current = version;
        setSnapshot(toSnapshot(store.getState()));
      }
    }, refreshMs);
    return () => clearInterval(timerId);
  }, [store, refreshMs]);
  return snapshot;
}

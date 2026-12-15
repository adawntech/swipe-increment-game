// 一定間隔と、画面を離れるときに保存する（design.md 9 章）
export interface VisibilitySource extends EventTarget {
  readonly visibilityState: DocumentVisibilityState;
}

export interface AutosaveOptions {
  save: () => void;
  /** 本番では document */
  documentEvents: VisibilitySource;
  /** 本番では window */
  windowEvents: EventTarget;
  intervalMs: number;
}

/** 自動保存を始め、止める関数を返す */
export function startAutosave(options: AutosaveOptions): () => void {
  const { save, documentEvents, windowEvents, intervalMs } = options;
  // スマホではタブを切り替えたあとに閉じられることが多いので、hidden になった時点で保存する
  const saveWhenHidden = () => {
    if (documentEvents.visibilityState === "hidden") {
      save();
    }
  };
  const timerId = setInterval(save, intervalMs);
  documentEvents.addEventListener("visibilitychange", saveWhenHidden);
  windowEvents.addEventListener("pagehide", save);
  return () => {
    clearInterval(timerId);
    documentEvents.removeEventListener("visibilitychange", saveWhenHidden);
    windowEvents.removeEventListener("pagehide", save);
  };
}

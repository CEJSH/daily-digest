import { useState } from "react";
import {
  applyReadingFont,
  readReadingFont,
  saveReadingFont,
  type ReadingFont,
} from "@/lib/reading-font";

function browserStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// 버튼 라벨을 각 서체로 그리면 고르지 않은 서체 파일까지 받게 되므로 현재 서체로 둔다.
const OPTIONS: Array<{ value: ReadingFont; label: string }> = [
  { value: "batang", label: "바탕" },
  { value: "dotum", label: "돋움" },
];

/** 상단 바의 서체 전환 — 바탕/돋움. 선택은 저장되어 다음 방문에도 유지된다. */
export function FontSwitcher() {
  const [font, setFont] = useState<ReadingFont>(() => readReadingFont(browserStorage()));

  const choose = (next: ReadingFont) => {
    setFont(next);
    applyReadingFont(document.documentElement, next);
    saveReadingFont(browserStorage(), next);
  };

  return (
    <div
      role="group"
      aria-label="본문 서체"
      className="inline-flex items-center rounded-full border border-border p-0.5"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => choose(o.value)}
          aria-pressed={font === o.value}
          className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
            font === o.value
              ? "bg-foreground text-background"
              : "text-foreground/75 hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

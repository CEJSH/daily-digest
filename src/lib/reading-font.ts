/**
 * 독자가 고른 본문 서체 — 바탕(KoPub Batang)/돋움(Pretendard). html[data-font]로 적용하며,
 * 렌더 전 적용은 index.html pre-paint 스크립트가 같은 키로 한다.
 */
export type ReadingFont = "batang" | "dotum";

export const FONT_STORAGE_KEY = "dd.v1.font";

export function readReadingFont(storage: Storage | null): ReadingFont {
  try {
    return storage?.getItem(FONT_STORAGE_KEY) === "dotum" ? "dotum" : "batang";
  } catch {
    return "batang";
  }
}

export function applyReadingFont(root: HTMLElement, font: ReadingFont): void {
  if (font === "dotum") root.setAttribute("data-font", "dotum");
  else root.removeAttribute("data-font");
}

export function saveReadingFont(storage: Storage | null, font: ReadingFont): void {
  try {
    storage?.setItem(FONT_STORAGE_KEY, font);
  } catch {
    /* private mode may block writes; ignore */
  }
}

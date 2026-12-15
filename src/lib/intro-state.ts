/**
 * 첫 화면 소개 블록(편집 원칙 + 에디터 노트)의 열림 상태.
 *
 * 우선순위: 사용자의 명시적 선택 → 레거시 키 → "본 적 있음" → 첫 방문(펼침).
 * 첫 방문자에게는 철학을 소개하고, 재방문자에게는 접어서 첫 뉴스를 앞에 둔다.
 * storage 쓰기가 막힌 환경(사생활 보호 모드)에서는 매번 첫 방문처럼 동작한다.
 */
export const INTRO_COLLAPSED_KEY = "dd.v1.editorialPrinciples.collapsed";
export const INTRO_SEEN_KEY = "dd.v1.intro.seen";
const LEGACY_COLLAPSED_KEY = "dd.editorialPrinciples.collapsed";

function safeSet(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value);
  } catch {
    /* private mode may block writes; ignore */
  }
}

function openFromCollapsed(value: string | null): boolean | null {
  if (value === "true") return false;
  if (value === "false") return true;
  return null;
}

export function readIntroOpen(storage: Storage | null): boolean {
  if (!storage) return true;
  try {
    return readStoredIntroOpen(storage);
  } catch {
    // 일부 웹뷰·격리된 iframe은 getItem에서도 throw한다. 페이지를 막지 않고 펼친다.
    return true;
  }
}

function readStoredIntroOpen(storage: Storage): boolean {
  const explicit = openFromCollapsed(storage.getItem(INTRO_COLLAPSED_KEY));
  if (explicit !== null) return explicit;

  const legacyValue = storage.getItem(LEGACY_COLLAPSED_KEY);
  const legacy = openFromCollapsed(legacyValue);
  if (legacy !== null) {
    safeSet(storage, INTRO_COLLAPSED_KEY, legacyValue as string);
    try {
      storage.removeItem(LEGACY_COLLAPSED_KEY);
    } catch {
      /* ignore */
    }
    return legacy;
  }

  return storage.getItem(INTRO_SEEN_KEY) !== "1";
}

export function markIntroSeen(storage: Storage | null): void {
  if (storage) safeSet(storage, INTRO_SEEN_KEY, "1");
}

export function saveIntroOpen(storage: Storage | null, open: boolean): void {
  if (storage) safeSet(storage, INTRO_COLLAPSED_KEY, String(!open));
}

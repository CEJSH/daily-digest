import { beforeEach, describe, expect, it } from "vitest";
import {
  INTRO_COLLAPSED_KEY,
  markIntroSeen,
  readIntroOpen,
  saveIntroOpen,
} from "@/lib/intro-state";

const LEGACY_KEY = "dd.editorialPrinciples.collapsed";

function throwingStorage(): Storage {
  return {
    length: 0,
    clear: () => {},
    key: () => null,
    getItem: () => null,
    removeItem: () => {},
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  };
}

describe("intro-state", () => {
  beforeEach(() => localStorage.clear());

  it("처음 방문이면 펼친다", () => {
    expect(readIntroOpen(localStorage)).toBe(true);
  });

  it("본 적 있으면 접는다", () => {
    markIntroSeen(localStorage);
    expect(readIntroOpen(localStorage)).toBe(false);
  });

  it("재방문자가 펼쳐 두면 펼친 채 유지", () => {
    markIntroSeen(localStorage);
    saveIntroOpen(localStorage, true);
    expect(readIntroOpen(localStorage)).toBe(true);
  });

  it("첫 방문에 접으면 다음에도 접힘", () => {
    saveIntroOpen(localStorage, false);
    expect(readIntroOpen(localStorage)).toBe(false);
  });

  it("레거시 키를 옮겨 존중", () => {
    localStorage.setItem(LEGACY_KEY, "false");
    markIntroSeen(localStorage);
    expect(readIntroOpen(localStorage)).toBe(true);
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(localStorage.getItem(INTRO_COLLAPSED_KEY)).toBe("false");
  });

  it("storage 쓰기 실패 시에도 펼친 상태로 동작", () => {
    const storage = throwingStorage();
    expect(() => markIntroSeen(storage)).not.toThrow();
    expect(() => saveIntroOpen(storage, false)).not.toThrow();
    expect(readIntroOpen(storage)).toBe(true);
  });

  it("storage 읽기가 throw해도 펼친다", () => {
    const storage = {
      ...throwingStorage(),
      getItem: () => {
        throw new Error("SecurityError");
      },
    };
    expect(readIntroOpen(storage)).toBe(true);
  });

  it("storage가 null이면 펼친다", () => {
    expect(readIntroOpen(null)).toBe(true);
    expect(() => markIntroSeen(null)).not.toThrow();
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SelectionCriteria } from "@/components/news/SelectionCriteria";
import { INTRO_COLLAPSED_KEY, INTRO_SEEN_KEY } from "@/lib/intro-state";

const COLLAPSED_LINE = "편집 원칙 · 내일도 영향을 미칠 이슈만 골랐습니다";

describe("SelectionCriteria 소개 블록", () => {
  beforeEach(() => localStorage.clear());

  it("첫 방문에 에디터 노트와 원칙 카드가 보인다", () => {
    render(<SelectionCriteria />);
    expect(screen.getByText(/오늘 이후에도/)).toBeInTheDocument();
    expect(screen.getByText("내일도 영향을 미칠 이슈")).toBeInTheDocument();
    expect(localStorage.getItem(INTRO_SEEN_KEY)).toBe("1");
  });

  it("재방문이면 접힌 한 줄만 보인다", () => {
    localStorage.setItem(INTRO_SEEN_KEY, "1");
    render(<SelectionCriteria />);
    expect(screen.getByText(COLLAPSED_LINE)).toBeInTheDocument();
    expect(screen.queryByText(/오늘 이후에도/)).toBeNull();
  });

  it("트리거를 누르면 펼치고 선택을 저장한다", () => {
    localStorage.setItem(INTRO_SEEN_KEY, "1");
    render(<SelectionCriteria />);
    fireEvent.click(screen.getByRole("button", { name: /편집 원칙/ }));
    expect(screen.getByText(/오늘 이후에도/)).toBeInTheDocument();
    expect(localStorage.getItem(INTRO_COLLAPSED_KEY)).toBe("false");
  });

  it('트리거에 "편집 원칙" 텍스트가 있다', () => {
    render(<SelectionCriteria />);
    expect(screen.getByRole("button", { name: /편집 원칙/ })).toBeInTheDocument();
  });
});

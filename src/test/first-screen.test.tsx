import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { IssueContents, NewsCard, EditorialLine } from "@/components/news";
import { topHeadline } from "@/hooks/use-archive-headlines";
import type { DailyDigest, NewsItem } from "@/types/digest";

const item = (n: number, extra: Partial<NewsItem> = {}): NewsItem => ({
  id: `id-${n}`,
  date: "2026-12-15",
  category: "경제",
  title: `제목 ${n}`,
  summary: ["요약"],
  whyImportant: "이유",
  sourceUrl: "https://example.com",
  ...extra,
});

describe("첫 화면", () => {
  it("목차는 01–N 제목을 기사 앵커로 연결한다", () => {
    render(<IssueContents items={[item(1), item(2)]} />);
    const nav = screen.getByRole("navigation", { name: "이번 호 목차" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[1]).toHaveAttribute("href", "#article-02");
    expect(links[1]).toHaveTextContent("제목 2");
  });

  it("기사 카드는 목차 앵커 id를 갖고, 톱 기사만 라벨을 단다", () => {
    const { container } = render(
      <>
        <NewsCard news={item(1, { isLead: true })} index={0} />
        <NewsCard news={item(2)} index={1} />
      </>,
    );
    expect(container.querySelector("#article-01")).not.toBeNull();
    expect(container.querySelector("#article-02")).not.toBeNull();
    expect(screen.getAllByText("톱 기사")).toHaveLength(1);
  });

  it("편집 원칙은 한 줄 링크로 /about을 가리킨다", () => {
    render(
      <MemoryRouter>
        <EditorialLine />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: /편집 원칙/ })).toHaveAttribute("href", "/about");
  });
});

describe("topHeadline", () => {
  const digest = (items: NewsItem[]) =>
    ({ date: "d", selectionCriteria: "", question: "", lastUpdatedAt: "x", items }) as DailyDigest;

  it("isLead 기사를 우선한다", () => {
    expect(topHeadline(digest([item(1), item(2, { isLead: true })]))).toBe("제목 2");
  });
  it("lead가 없으면 첫 기사", () => {
    expect(topHeadline(digest([item(1), item(2)]))).toBe("제목 1");
  });
  it("기사가 없으면 undefined", () => {
    expect(topHeadline(digest([]))).toBeUndefined();
  });
});

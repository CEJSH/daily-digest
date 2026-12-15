import type { NewsItem } from "@/types/news";

export function articleAnchorId(index: number): string {
  return `article-${String(index + 1).padStart(2, "0")}`;
}

interface IssueContentsProps {
  items: NewsItem[];
}

/**
 * 호 목차 — 01–04 제목만 한 화면에 모아 "몇 분이면 끝난다"를 먼저 보여 준다.
 * 각 항목은 본문 기사로 이동하는 앵커.
 */
export function IssueContents({ items }: IssueContentsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="이번 호 목차" className="border-y border-rule">
      <ol>
        {items.map((item, index) => (
          <li key={item.id} className="border-b border-border last:border-b-0">
            <a
              href={`#${articleAnchorId(index)}`}
              className="group flex items-baseline gap-3 py-3 transition-colors hover:bg-callout-bg/40"
            >
              <span className="w-6 shrink-0 font-serif text-base font-bold text-accent" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 font-serif text-base leading-snug text-foreground/90 group-hover:text-foreground md:text-[1.0625rem]">
                {item.title}
              </span>
              <span className="shrink-0 text-[0.8125rem] text-foreground/75">
                {item.category}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

import { useMemo } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { formatReadingTimeMinutes } from "@/types/news";

interface HeaderProps {
  lastUpdatedAt: string;
  /** 이번 호 기사 수. 0이면 "오늘 N건" 헤드라인 대신 날짜만 노출. */
  itemCount: number;
  /** 이번 호 전체 읽기 시간(초). */
  totalReadingSeconds: number;
}

function issueNumberFor(date: Date): string {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return String(dayOfYear).padStart(3, "0");
}

/**
 * 오늘의 호 마스트헤드. 매일 오는 독자가 가장 먼저 알아야 할 것은
 * 슬로건이 아니라 "오늘 몇 건, 몇 분"이다 — 슬로건은 TopBar 부제에 둔다.
 */
export function Header({ lastUpdatedAt, itemCount, totalReadingSeconds }: HeaderProps) {
  const { longDate, updatedTime, updatedDay, issueNo, yearLine } = useMemo(() => {
    const today = new Date();
    const updatedDate = new Date(lastUpdatedAt);
    return {
      longDate: format(today, "yyyy년 M월 d일 EEEE", { locale: ko }),
      updatedTime: format(updatedDate, "HH:mm"),
      updatedDay: format(updatedDate, "yyyy.MM.dd"),
      issueNo: issueNumberFor(today),
      yearLine: format(today, "'Vol.' yyyy"),
    };
  }, [lastUpdatedAt]);

  return (
    <header className="pb-6 pt-8 md:pb-8 md:pt-12">
      <div className="mb-5 flex items-center gap-4">
        <span className="eyebrow text-accent">No. {issueNo}</span>
        <span className="h-px flex-1 bg-border" />
        <span className="eyebrow text-foreground/75">{yearLine}</span>
      </div>

      <p className="font-serif text-base font-medium text-foreground/80 md:text-lg">
        {longDate}
      </p>

      {itemCount > 0 && (
        <h1 className="mt-2 font-serif text-[2rem] font-bold leading-[1.1] tracking-[-0.03em] md:text-[2.75rem]">
          오늘 {itemCount}건,{" "}
          <span className="text-accent-quiet">
            {formatReadingTimeMinutes(totalReadingSeconds)}
          </span>
        </h1>
      )}

      <p className="mt-3 text-[0.8125rem] text-foreground/75">
        Updated {updatedDay} · {updatedTime}
      </p>
    </header>
  );
}

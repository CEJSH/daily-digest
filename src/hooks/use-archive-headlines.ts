import { useQueries } from "@tanstack/react-query";
import type { DailyDigest, DigestIndexEntry } from "@/types/digest";
import { fetchArchivedDigest } from "@/lib/digest-api";

/** 호의 톱 헤드라인: isLead 기사, 없으면 중요도 정렬상 첫 기사. */
export function topHeadline(digest: DailyDigest): string | undefined {
  const items = digest.items ?? [];
  return (items.find((i) => i.isLead) ?? items[0])?.title;
}

/**
 * 아카이브 목록용 날짜→톱 헤드라인. index.json에 headline이 있으면 그대로 쓰고,
 * 없는 날만 스냅샷을 불러온다. queryKey가 useArchivedDigest와 같아
 * 목록에서 받은 스냅샷은 호 페이지에서 다시 받지 않는다.
 */
export function useArchiveHeadlines(
  entries: DigestIndexEntry[],
  enabled: boolean,
): Map<string, string> {
  const missing = entries.filter((e) => !e.headline);
  const results = useQueries({
    queries: missing.map((e) => ({
      queryKey: ["archivedDigest", e.path],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchArchivedDigest(e.path, { signal }),
      staleTime: Infinity,
      enabled,
    })),
  });

  const map = new Map<string, string>();
  for (const e of entries) if (e.headline) map.set(e.date, e.headline);
  missing.forEach((e, i) => {
    const data = results[i]?.data;
    const title = data ? topHeadline(data) : undefined;
    if (title) map.set(e.date, title);
  });
  return map;
}

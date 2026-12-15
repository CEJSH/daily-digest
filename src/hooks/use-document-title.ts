import { useEffect } from "react";

export const DEFAULT_DOCUMENT_TITLE = "PICKY — 오늘 필요한 최소한의 뉴스";

/** 라우트별 탭 제목. 빌드 타임 SEO 페이지(scripts/lib/seo-render.mjs)와 같은 형식을 쓴다. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

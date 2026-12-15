#!/usr/bin/env node
/**
 * Post-build SEO generator (vite build 이후 dist/에 실행).
 *
 * 정적 호스팅 SPA라 크롤러가 보는 HTML이 모든 경로에서 동일하고 본문도 비어 있었다.
 * 빌드 시점에 호별 정적 HTML을 미리 그려 검색엔진(특히 JS 렌더링이 제한적인 네이버)이
 * 제목·설명·기사 목록을 읽을 수 있게 한다. React는 마운트 시 #root 내용을 교체한다.
 *
 * 생성물:
 *   dist/index.html                    최신 호 메타·본문
 *   dist/archive.html                  아카이브 목록(전 호 링크)
 *   dist/archive/<date>.html           호별 메타·본문·JSON-LD
 * (vercel.json cleanUrls로 /archive, /archive/<date> 경로에 서빙)
 *   dist/sitemap.xml, dist/rss.xml, dist/robots.txt
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, buildEnv, loadArchive, loadLatestDigest, siteUrl } from "./lib/digest-source.mjs";
import {
  BRAND,
  DEFAULT_TITLE,
  describe,
  dot,
  esc,
  jsonLd,
  renderIssueBody,
  renderPage,
  renderRss,
  renderSitemap,
} from "./lib/seo-render.mjs";

const DIST = join(ROOT, "dist");
function write(rel, content) {
  const path = join(DIST, rel);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, content);
}

async function main() {
  const env = buildEnv();
  const site = siteUrl(env);
  if (!site) console.warn("⚠ VITE_SITE_URL 미설정: canonical·sitemap에 절대 URL을 쓸 수 없습니다.");

  const template = readFileSync(join(DIST, "index.html"), "utf-8");
  const latest = await loadLatestDigest(env);
  let archive = await loadArchive(env);
  if (!archive.some((a) => a.date === latest.date)) {
    archive = [{ date: latest.date, digest: latest }, ...archive];
  }

  write(
    "index.html",
    renderPage(template, {
      title: DEFAULT_TITLE,
      description: describe(latest),
      url: site ? `${site}/` : "",
      image: site ? `${site}/og.png` : "",
      body: renderIssueBody(latest, { heading: `${BRAND} · ${dot(latest.date)}` }),
      ld: jsonLd(latest, site ? `${site}/` : ""),
    }),
  );

  const archiveList = archive
    .map(({ date, digest }) => `<li><a href="/archive/${date}">${dot(date)}</a> ${esc(describe(digest))}</li>`)
    .join("");
  write(
    "archive.html",
    renderPage(template, {
      title: `지난 호 — ${BRAND}`,
      description: `${BRAND}의 지난 뉴스 다이제스트 ${archive.length}개 호를 날짜별로 볼 수 있습니다.`,
      url: site ? `${site}/archive` : "",
      body: `<main><h1>지난 호</h1><ul>${archiveList}</ul></main>`,
    }),
  );

  for (const { date, digest } of archive) {
    const url = site ? `${site}/archive/${date}` : "";
    write(
      `archive/${date}.html`,
      renderPage(template, {
        title: `${BRAND} · ${dot(date)}`,
        description: describe(digest),
        url,
        body: renderIssueBody(digest, { heading: `${BRAND} · ${dot(date)}` }),
        ld: jsonLd(digest, url),
      }),
    );
  }

  if (site) {
    write("sitemap.xml", renderSitemap(site, archive, latest.date));
    write("rss.xml", renderRss(site, archive));
    const robots = readFileSync(join(ROOT, "public", "robots.txt"), "utf-8").trimEnd();
    write("robots.txt", `${robots}\n\nSitemap: ${site}/sitemap.xml\n`);
  }
  console.log(`✓ SEO pages generated: ${archive.length} issues${site ? " + sitemap/rss" : ""}`);
}

main().catch((err) => {
  console.error("✗ SEO generation failed:", err);
  process.exit(1);
});

import { describe as describeText, renderPage, renderSitemap, renderIssueBody, publishedItems } from "../../scripts/lib/seo-render.mjs";

const TEMPLATE = `<html><head>
<title>PICKY — 오늘 필요한 최소한의 뉴스</title>
<meta name="description" content="기본 설명" />
<meta property="og:title" content="기본" />
<meta property="og:image" content="https://site/og.png" />
</head><body><div id="root"></div></body></html>`;

const digest = {
  date: "2026-10-16",
  items: [
    { title: "반도체 수출규제 강화", summary: ["요약 <b>1</b>"], whyImportant: "공급망 영향", sourceUrl: "https://a.example/1", sourceName: "A", status: "kept", category: "산업" },
    { title: "드롭된 기사", summary: ["x"], status: "dropped" },
  ],
};

describe("generate-seo", () => {
  it("발행 상태가 아닌 항목은 제외한다", () => {
    expect(publishedItems(digest).map((i: { title: string }) => i.title)).toEqual(["반도체 수출규제 강화"]);
  });

  it("호 설명에 날짜와 기사 제목을 담는다", () => {
    expect(describeText(digest)).toBe("2026.10.16 핵심 뉴스: 반도체 수출규제 강화");
  });

  it("메타 태그·canonical·본문을 주입하고 HTML을 이스케이프한다", () => {
    const html = renderPage(TEMPLATE, {
      title: "PICKY · 2026.10.16",
      description: 'a "quoted" <desc>',
      url: "https://site/archive/2026-10-16",
      body: renderIssueBody(digest, { heading: "PICKY · 2026.10.16" }),
      ld: '{"x":"\\u003c/script>"}',
    });
    expect(html).toContain("<title>PICKY · 2026.10.16</title>");
    expect(html).toContain('<meta name="description" content="a &quot;quoted&quot; &lt;desc&gt;" />');
    expect(html).toContain('<meta property="og:title" content="PICKY · 2026.10.16" />');
    expect(html).toContain('<link rel="canonical" href="https://site/archive/2026-10-16" />');
    expect(html).toContain("<h2>반도체 수출규제 강화</h2>");
    expect(html).toContain("<li>요약 &lt;b&gt;1&lt;/b&gt;</li>");
    expect(html).not.toContain("드롭된 기사");
    expect(html).not.toContain("</script>\"}");
  });

  it("사이트맵에 모든 호 URL을 넣는다", () => {
    const xml = renderSitemap("https://site", [{ date: "2026-10-16" }, { date: "2026-10-14" }], "2026-10-16");
    expect(xml).toContain("<loc>https://site/archive/2026-10-14</loc>");
    expect(xml).toContain("<loc>https://site/</loc>");
  });
});

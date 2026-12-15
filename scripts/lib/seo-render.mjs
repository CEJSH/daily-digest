/**
 * SEO 정적 페이지 렌더링 (순수 함수). scripts/generate-seo.mjs에서 사용하며 단위 테스트 대상.
 */
export const BRAND = "PICKY";
export const DEFAULT_TITLE = "PICKY — 오늘 필요한 최소한의 뉴스";
export const DEFAULT_DESC =
  "PICKY는 하루에 필요한 뉴스를 최소한으로 선별해 정리합니다. 3분 만에 오늘 하루를 파악하세요.";

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const dot = (date) => String(date).replace(/-/g, ".");

export function publishedItems(digest) {
  return (digest?.items ?? []).filter(
    (it) => it && it.title && (it.status == null || ["kept", "published"].includes(it.status)),
  );
}

export function describe(digest) {
  const titles = publishedItems(digest).slice(0, 3).map((it) => it.title);
  if (!titles.length) return DEFAULT_DESC;
  const text = `${dot(digest.date)} 핵심 뉴스: ${titles.join(" · ")}`;
  return text.length > 155 ? `${text.slice(0, 154)}…` : text;
}

export function jsonLd(digest, url) {
  const items = publishedItems(digest);
  const data = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${BRAND} · ${dot(digest.date)}`,
    description: describe(digest),
    url,
    datePublished: digest.date,
    inLanguage: "ko-KR",
    publisher: { "@type": "Organization", name: BRAND },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: it.title,
        url: it.sourceUrl || undefined,
      })),
    },
  };
  // </script> 탈출 방지
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function renderIssueBody(digest, { heading }) {
  const items = publishedItems(digest);
  const articles = items
    .map((it) => {
      const summary = (it.summary ?? []).map((s) => `<li>${esc(s)}</li>`).join("");
      const source = it.sourceUrl
        ? `<p><a href="${esc(it.sourceUrl)}" rel="noopener">${esc(it.sourceName || "원문")}</a></p>`
        : "";
      return `<article><h2>${esc(it.title)}</h2>${it.category ? `<p>${esc(it.category)}</p>` : ""}<ul>${summary}</ul>${
        it.whyImportant ? `<p>왜 중요한가: ${esc(it.whyImportant)}</p>` : ""
      }${source}</article>`;
    })
    .join("");
  return `<main><h1>${esc(heading)}</h1>${articles}<nav><a href="/archive">지난 호 보기</a></nav></main>`;
}

export function renderPage(template, { title, description, url, image, body, ld }) {
  let html = template;
  const setMeta = (attr, key, content) => {
    const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
    html = re.test(html)
      ? html.replace(re, `$1${esc(content)}$2`)
      : html.replace("</head>", `    <meta ${attr}="${key}" content="${esc(content)}" />\n  </head>`);
  };
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  setMeta("name", "description", description);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  if (url) {
    setMeta("property", "og:url", url);
    html = html.replace("</head>", `    <link rel="canonical" href="${esc(url)}" />\n  </head>`);
  }
  if (image) {
    setMeta("property", "og:image", image);
    setMeta("name", "twitter:image", image);
  }
  html = html.replace(
    "</head>",
    `    <link rel="alternate" type="application/rss+xml" title="${BRAND}" href="/rss.xml" />\n  </head>`,
  );
  if (ld) {
    html = html.replace("</head>", `    <script type="application/ld+json">${ld}</script>\n  </head>`);
  }
  return html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

export function renderSitemap(site, archive, latestDate) {
  const urls = [
    { loc: `${site}/`, lastmod: latestDate, changefreq: "daily", priority: "1.0" },
    { loc: `${site}/archive`, lastmod: latestDate, changefreq: "daily", priority: "0.6" },
    ...archive.map(({ date }) => ({ loc: `${site}/archive/${date}`, lastmod: date, priority: "0.8" })),
  ];
  const body = urls
    .map(
      (u) =>
        `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}${
          u.changefreq ? `<changefreq>${u.changefreq}</changefreq>` : ""
        }<priority>${u.priority}</priority></url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function renderRss(site, archive) {
  const items = archive
    .slice(0, 30)
    .map(({ date, digest }) => {
      const link = `${site}/archive/${date}`;
      const list = publishedItems(digest)
        .map((it) => `<li>${esc(it.title)}</li>`)
        .join("");
      return `    <item>
      <title>${esc(`${BRAND} · ${dot(date)}`)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${new Date(`${date}T07:30:00+09:00`).toUTCString()}</pubDate>
      <description>${esc(`<ul>${list}</ul>`)}</description>
    </item>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(DEFAULT_TITLE)}</title>
    <link>${esc(site)}/</link>
    <description>${esc(DEFAULT_DESC)}</description>
    <language>ko</language>
${items}
  </channel>
</rss>
`;
}

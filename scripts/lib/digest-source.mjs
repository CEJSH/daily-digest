/**
 * 빌드 스크립트(OG·SEO) 공용 데이터 로더.
 *
 * 운영 데이터는 백엔드 저장소가 발행하는 JSON이므로 빌드 시점에 원격에서 가져온다.
 * 원격 URL이 없거나 실패하면 저장소에 포함된 public/daily_digest.json으로 대체한다
 * (로컬 개발·오프라인 빌드용). 아카이브는 원격에서만 가져올 수 있다.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";

export const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const LOCAL_DIGEST = join(ROOT, "public", "daily_digest.json");

export function buildEnv() {
  const mode = process.env.NODE_ENV === "development" ? "development" : "production";
  return { ...loadEnv(mode, ROOT, "VITE_"), ...pickViteEnv(process.env) };
}

function pickViteEnv(env) {
  return Object.fromEntries(Object.entries(env).filter(([k]) => k.startsWith("VITE_")));
}

function resolveBase(env) {
  if (env.VITE_DIGEST_BASE) return env.VITE_DIGEST_BASE.replace(/\/+$/, "");
  if (!env.VITE_DIGEST_URL) return null;
  const u = new URL(env.VITE_DIGEST_URL);
  u.pathname = u.pathname.replace(/\/[^/]*$/, "");
  u.search = "";
  return u.toString().replace(/\/+$/, "");
}

function isRemote(url) {
  return /^https?:\/\//.test(url) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url);
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

/** 오늘의 호. 원격 → 로컬 순으로 시도. */
export async function loadLatestDigest(env = buildEnv()) {
  if (env.VITE_DIGEST_URL && isRemote(env.VITE_DIGEST_URL)) {
    try {
      return await getJson(env.VITE_DIGEST_URL);
    } catch (err) {
      console.warn(`⚠ 원격 digest 로드 실패, 로컬 파일 사용: ${err.message}`);
    }
  }
  if (!existsSync(LOCAL_DIGEST)) throw new Error(`Digest not found at ${LOCAL_DIGEST}`);
  return JSON.parse(readFileSync(LOCAL_DIGEST, "utf-8"));
}

/** 아카이브 전체: [{ date, digest }] 최신순. 원격 base가 없으면 빈 배열. */
export async function loadArchive(env = buildEnv()) {
  const base = resolveBase(env);
  if (!base || !isRemote(base)) return [];
  let index;
  try {
    index = await getJson(`${base}/index.json`);
  } catch (err) {
    console.warn(`⚠ 아카이브 인덱스 로드 실패: ${err.message}`);
    return [];
  }
  const dates = [...new Set(index.dates ?? [])].sort().reverse();
  const results = await Promise.allSettled(
    dates.map(async (date) => ({ date, digest: await getJson(`${base}/archive/${date}.json`) })),
  );
  return results.filter((r) => r.status === "fulfilled").map((r) => r.value);
}

export function siteUrl(env = buildEnv()) {
  return (env.VITE_SITE_URL || "").replace(/\/+$/, "");
}

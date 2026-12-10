// /sitemap.xml — 公開ページ・ホーム・タグ一覧の URL。ルートを足したら、ここにもその URL を足す。
// XML の組み立ては theme-utils の buildSitemap に任せる。
import { getCollection } from "astro:content";
import type { CosenseSitePage } from "@cosense-site-kit/core";
import { buildSitemap, isPublicTag, path, type SitemapUrl } from "@cosense-site-kit/theme-utils";
import type { APIContext } from "astro";

export async function GET(context: APIContext): Promise<Response> {
  const base = context.site;
  const abs = (p: string) => (base ? new URL(p, base).href : p);

  const pages = (await getCollection("pages")) as { data: CosenseSitePage }[];
  const urls: SitemapUrl[] = [{ loc: abs(path("")) }];

  for (const entry of pages) {
    urls.push({
      loc: abs(path(entry.data.slug)),
      lastmod: entry.data.modifiedAt ?? entry.data.publishedAt,
    });
  }

  const tags = new Set<string>();
  for (const entry of pages) {
    for (const tag of entry.data.tags) if (isPublicTag(tag)) tags.add(tag);
  }
  for (const tag of tags) urls.push({ loc: abs(path(`tags/${tag}`)) });

  return new Response(buildSitemap(urls), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

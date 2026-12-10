// /robots.txt — すべて許可し、sitemap の絶対 URL を案内する。
import { buildRobotsTxt, path } from "@cosense-site-kit/theme-utils";
import type { APIContext } from "astro";

export function GET(context: APIContext): Response {
  const base = context.site;
  const sitemapUrl = base ? new URL(path("sitemap.xml"), base).href : undefined;
  return new Response(buildRobotsTxt({ sitemapUrl }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

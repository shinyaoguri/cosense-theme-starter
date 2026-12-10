// テーマの入口 (Astro Integration)。ここに書くのは「どの URL にどのテンプレートを当てるか」と
// テーマのオプションだけ。ページの本文やナビの中身はここに書かない (Cosense に書く)。
// 新しい一覧ページなどを足すときは、下の injectRoute に 1 行足して templates/ にファイルを置く。
// `src/pages/` は使わない (ルートの置き場をここ 1 か所にするため)。
import { fileURLToPath } from "node:url";
import { optionsVirtualModule } from "@cosense-site-kit/theme-utils/integration";
import type { AstroIntegration } from "astro";

/**
 * astro.config.ts から渡すテーマのオプション。
 *
 * ナビ・ホームに出すページ・記事一覧の条件はオプションにしない。Cosense の `.site` ページで宣言する
 * (ブラウザだけで変えられるようにするため)。オプションにするのは、リポジトリの持ち主が決める値だけ。
 */
export interface ThemeOptions {
  /** ヘッダーのサイト名。未指定なら cosense.config.ts の site.title。 */
  siteTitle?: string;
  /** フッターの著作者表示 ("© <年>" の後ろ)。未指定なら site.title。 */
  copyright?: string;
  /** 指定すると著作者表示をこの URL へのリンクにする。 */
  copyrightUrl?: string;
}

/** テンプレートが `virtual:theme/options` から受け取る形。 */
export type ThemeRuntimeOptions = ThemeOptions;

const VIRTUAL_ID = "virtual:theme/options";

export default function theme(opts: ThemeOptions = {}): AstroIntegration {
  const options: ThemeRuntimeOptions = {
    siteTitle: opts.siteTitle,
    copyright: opts.copyright,
    copyrightUrl: opts.copyrightUrl,
  };

  return {
    // テーマを自作して配るときは、ここをテーマの名前に変える。
    name: "cosense-theme-starter",
    hooks: {
      "astro:config:setup": ({ injectRoute, updateConfig }) => {
        updateConfig({
          vite: { plugins: [optionsVirtualModule(VIRTUAL_ID, options)] },
        });

        const here = (p: string) => fileURLToPath(new URL(`./${p}`, import.meta.url));

        // 固定の URL を持つページ。
        injectRoute({ pattern: "/", entrypoint: here("templates/home.astro") });
        injectRoute({ pattern: "/tags/[tag]", entrypoint: here("templates/tag.astro") });
        // `/404` は Astro が dist/404.html として出力し、GitHub Pages が未知の URL に使う。
        injectRoute({ pattern: "/404", entrypoint: here("templates/404.astro") });

        // 検索エンジン・フィード向けのエンドポイント (ページではない)。
        injectRoute({ pattern: "/sitemap.xml", entrypoint: here("templates/sitemap.xml.ts") });
        injectRoute({ pattern: "/robots.txt", entrypoint: here("templates/robots.txt.ts") });
        injectRoute({ pattern: "/feed.xml", entrypoint: here("templates/feed.xml.ts") });

        // Cosense の各ページ (/<slug>)。ページごとのテンプレートの振り分けは _dispatcher.astro。
        injectRoute({ pattern: "/[...slug]", entrypoint: here("templates/_dispatcher.astro") });
      },
    },
  };
}

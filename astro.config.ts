import { defineConfig } from "astro/config";
import cosense from "@cosense-site-kit/astro";
// テーマはこのリポジトリの theme/ にある (vendored)。自由に書き換えてよい。
// npm から取り込むのはフレームワーク (@cosense-site-kit/*) だけ。
import theme from "./theme";

// GitHub Actions が渡すリポジトリ所有者。ローカルビルドでは undefined。
const owner = process.env.GITHUB_REPOSITORY_OWNER;

export default defineConfig({
  integrations: [
    // Cosense からページを取り込む (設定の本体は cosense.config.ts)。
    cosense({ configFile: "./cosense.config.ts" }),

    // テーマ。オプションは theme/index.ts の ThemeOptions を参照。
    // ナビやホームに出すページはここではなく Cosense の `.site` ページで宣言する。
    theme({
      // フッターの著作者表示。GitHub Actions 上ではリポジトリの所有者が自動で入る。
      // 本名や組織名にしたいときは文字列で上書きする (例: "Taro Yamada")。
      copyright: owner,
      copyrightUrl: owner && `https://github.com/${owner}`,
    }),
  ],
});

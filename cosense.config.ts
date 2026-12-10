import { defineCosenseSite } from "@cosense-site-kit/core";

// サイトの設定。ここに書くのは「どの Cosense プロジェクトを、どの URL で公開するか」だけで、
// ページの本文やナビは Cosense 側 (各ページと `.site` ページ) に書く (AGENTS.md)。
//
// 利用者ごとの値はここに直書きしない。テンプレートから作ったリポジトリがコードを編集せずに動くように、
// 次の値は環境変数から決まる:
//
//   * source.project — 公開 Cosense プロジェクト名。GitHub のリポジトリ変数 COSENSE_PROJECT
//     (Settings → Secrets and variables → Actions → Variables) に登録する。
//     ローカルでは `COSENSE_PROJECT=<名前> npm run dev`。未設定ならビルドを止める
//     (他人のサイトを黙ってビルドしないため)。
//   * site.baseUrl / site.base — デプロイのワークフローが PAGES_ORIGIN / PAGES_BASE_PATH
//     (actions/configure-pages の出力) として渡す。下のリテラルはローカルビルド用の既定値。
//   * site.title — 既定はリポジトリ名。好みで書き換えてよい。
const project = process.env.COSENSE_PROJECT;
if (!project) {
  throw new Error(
    "COSENSE_PROJECT is not set. Set your public Cosense project name as the " +
      "COSENSE_PROJECT repository variable (Settings → Secrets and variables → " +
      "Actions → Variables), or run locally with COSENSE_PROJECT=<name>.",
  );
}

// GitHub Actions が渡す "owner/repo"。ローカルビルドでは汎用の名前に落とす。
const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];

export default defineCosenseSite({
  site: {
    title: repoName || "My Cosense Site",
    description: "A site published from Cosense",
    baseUrl: process.env.PAGES_ORIGIN || "http://localhost:4321",
    base: process.env.PAGES_BASE_PATH || "/",
    lang: "ja",
  },

  source: {
    type: "cosense",
    project,
  },

  // 公開は opt-in: `#publish` を付けたページだけがサイトに出る。
  publish: {
    default: "none",
    includeTags: ["publish"],
    excludeTags: ["draft", "private", "internal"],
  },

  routing: {
    slug: "metadata-or-encoded-title",
  },

  deploy: {
    target: "github-pages",
    schedule: "17 1,13 * * *",
  },
});

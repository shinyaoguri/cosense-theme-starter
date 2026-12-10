#!/usr/bin/env node
// `npm run check` — cosense-site-kit の考え方 (コンテンツは Cosense、リポジトリは見せ方だけ) と
// 公開に必要な最低限が守られているかを、デザインに依存しない形で検査する。
// テーマを作り直しても成り立つものだけを入れている。落ちたらメッセージと AGENTS.md を読むこと。
//
//   1. コンテンツの置き場    src/pages/ が無い・Markdown が無い・Cosense 以外のコレクションが無い
//   2. 型チェック            astro check
//   3. ビルド結果            必須の出力がそろっている・サイト内リンクがサブパス公開で壊れない
//
// 使い方: COSENSE_PROJECT=<プロジェクト名> npm run check   (先に npm run fetch でページを取得しておく)

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

// ビルド結果に必ず含まれるべきファイル。ルートを外した・足したときはここも合わせる。
const REQUIRED_OUTPUTS = ["index.html", "404.html", "sitemap.xml", "robots.txt", "feed.xml"];

// サブパス公開を模すためのベースパス。GitHub Pages のプロジェクトページ (/<リポジトリ名>/) と同じ状況を作る。
const CHECK_BASE = "/__check__";

const root = process.cwd();
const failures = [];

function pass(name) {
  console.log(`  ✓ ${name}`);
}
function fail(name, details, hint) {
  console.log(`  ✗ ${name}`);
  for (const d of details) console.log(`      · ${d}`);
  if (hint) console.log(`      → ${hint}`);
  failures.push(name);
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const rel = (p) => relative(root, p);

// ───────────────────────── 1. コンテンツの置き場 ─────────────────────────
console.log("\n1. コンテンツの置き場");

if (existsSync(join(root, "src/pages"))) {
  fail(
    "src/pages/ が無い",
    ["src/pages/ があります"],
    "ルートは theme/index.ts の injectRoute で作り、本文は Cosense のページに書く (AGENTS.md「どこに何を書くか」)",
  );
} else {
  pass("src/pages/ が無い");
}

const markdown = [...walk(join(root, "src")), ...walk(join(root, "theme"))].filter((p) =>
  /\.(md|mdx|markdown)$/i.test(p),
);
if (markdown.length > 0) {
  fail(
    "src/ と theme/ に Markdown / MDX が無い",
    markdown.map(rel),
    "ページの本文は Cosense に書く。リポジトリに置くとサイトの中身を Cosense で編集できなくなる",
  );
} else {
  pass("src/ と theme/ に Markdown / MDX が無い");
}

const contentConfigPath = join(root, "src/content.config.ts");
if (!existsSync(contentConfigPath)) {
  fail("src/content.config.ts がある", ["src/content.config.ts が見つかりません"]);
} else {
  const src = readFileSync(contentConfigPath, "utf8");
  const collections = (src.match(/defineCollection\s*\(/g) ?? []).length;
  const cosense = (src.match(/cosenseLoader\s*\(/g) ?? []).length;
  const otherLoaders = /from\s+["']astro\/loaders["']/.test(src);
  if (collections > cosense || otherLoaders) {
    fail(
      "コンテンツのコレクションが Cosense のものだけ",
      [
        `defineCollection: ${collections} 個 / cosenseLoader: ${cosense} 個`,
        ...(otherLoaders ? ["astro/loaders (glob / file) を使っています"] : []),
      ],
      "サイトのコンテンツは cosenseLoader の pages コレクションだけにする",
    );
  } else {
    pass("コンテンツのコレクションが Cosense のものだけ");
  }
}

// ───────────────────────── 2. 型チェック・3. ビルド ─────────────────────────
if (!process.env.COSENSE_PROJECT) {
  console.log("\nCOSENSE_PROJECT が未設定のため、型チェックとビルドの検査を実行できません。");
  console.log("  例: COSENSE_PROJECT=<プロジェクト名> npm run check");
  process.exit(1);
}
if (!existsSync(join(root, ".cosense-cache"))) {
  console.log("\n.cosense-cache がありません。先に `npm run fetch` で Cosense からページを取得してください。");
  process.exit(1);
}

const astroBin = join(root, "node_modules/.bin/astro");

console.log("\n2. 型チェック (astro check)");
const typecheck = spawnSync(astroBin, ["check"], { stdio: "pipe", encoding: "utf8" });
if (typecheck.status === 0) {
  pass("型エラーが無い");
} else {
  console.log(`${typecheck.stdout}${typecheck.stderr}`.trimEnd());
  fail("型エラーが無い", ["上の astro check の出力を参照"]);
}

console.log(`\n3. ビルド結果 (ベースパス ${CHECK_BASE} で一時ディレクトリへビルド)`);
const outDir = mkdtempSync(join(tmpdir(), "cosense-check-"));
try {
  const build = spawnSync(astroBin, ["build", "--outDir", outDir], {
    stdio: "pipe",
    encoding: "utf8",
    env: { ...process.env, PAGES_BASE_PATH: CHECK_BASE },
  });
  if (build.status !== 0) {
    console.log(`${build.stdout}${build.stderr}`.trimEnd().split("\n").slice(-30).join("\n"));
    fail("ビルドが通る", ["上の astro build の出力を参照"]);
  } else {
    pass("ビルドが通る");

    const missing = REQUIRED_OUTPUTS.filter((f) => !existsSync(join(outDir, f)));
    if (missing.length > 0) {
      fail(
        "必須の出力がそろっている",
        missing.map((f) => `${f} がありません`),
        "theme/index.ts の injectRoute を確認する。意図して外したなら scripts/check.mjs の REQUIRED_OUTPUTS も直す",
      );
    } else {
      pass(`必須の出力がそろっている (${REQUIRED_OUTPUTS.join(", ")})`);
    }

    // サイト内リンク (/ で始まる href / src / srcset / action) が、すべてベースパスの下を指すか。
    // path() / navHref() を通さずに "/about" のように直書きすると、サブパス公開のサイトで壊れる。
    const offenders = [];
    let count = 0;
    for (const file of walk(outDir).filter((p) => p.endsWith(".html"))) {
      const html = readFileSync(file, "utf8");
      for (const m of html.matchAll(/\s(href|src|srcset|action)="([^"]*)"/g)) {
        const urls = m[1] === "srcset" ? m[2].split(",").map((s) => s.trim().split(/\s+/)[0]) : [m[2]];
        for (const url of urls) {
          if (!url.startsWith("/")) continue; // 外部 URL・相対・# は対象外
          count++;
          const ok = !url.startsWith("//") && (url === CHECK_BASE || url.startsWith(`${CHECK_BASE}/`));
          if (!ok) offenders.push(`${relative(outDir, file)}: ${m[1]}="${url}"`);
        }
      }
    }
    if (offenders.length > 0) {
      fail(
        "サイト内リンクがサブパス公開で壊れない",
        [...offenders.slice(0, 20), ...(offenders.length > 20 ? [`ほか ${offenders.length - 20} 件`] : [])],
        "サイト内リンクは path(slug)、.site の nav 項目は navHref() で作る (@cosense-site-kit/theme-utils)",
      );
    } else {
      pass(`サイト内リンクがサブパス公開で壊れない (${count} 件)`);
    }
  }
} finally {
  rmSync(outDir, { recursive: true, force: true });
}

console.log("");
if (failures.length > 0) {
  console.log(`✗ ${failures.length} 件の検査が失敗しました。`);
  process.exit(1);
}
console.log("✓ すべての検査に通りました。");

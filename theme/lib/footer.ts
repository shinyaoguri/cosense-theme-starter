// 実例: サイト全体の設定をテンプレートに直書きせず、Cosense の `.site` ページから読む。
//
// `.site` の `code:site.yaml` には、nav / home などの既定のキーに加えて、テーマ独自のセクションを
// 書ける (cosense-site-kit はそれを捨てずに SiteStructure に残す)。このテーマは `footer:` を読む:
//
//   footer:
//     links:
//       - { label: "About",  page: "About" }                 # Cosense のページへ
//       - { label: "GitHub", href: "https://github.com/you" } # 外部 URL へ
//
// セクションが無ければ何も出さない。要らなければこのファイルと Footer.astro の呼び出しを消してよい。
// 自分のテーマで同じことをするときも、この形 (`.site` のセクション + ここで検証する関数) に倣う。
// ページ単位の構造化データ (メンバー一覧など) は `.site` ではなく、そのページの
// `code:<名前>.yaml` ブロックに置く (AGENTS.md)。
import type { SiteStructure } from "@cosense-site-kit/core";
import { navHref } from "@cosense-site-kit/theme-utils";

export interface FooterLink {
  label: string;
  href: string;
}

type RawLink = { label: string; page: string } | { label: string; href: string };

function isRawLink(value: unknown): value is RawLink {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (typeof v.label !== "string" || v.label.length === 0) return false;
  const hasPage = typeof v.page === "string" && v.page.length > 0;
  const hasHref = typeof v.href === "string" && v.href.length > 0;
  return hasPage !== hasHref; // どちらか一方だけ
}

// フッターは全ページで描画されるので、同じ警告をページ数だけ出さないようにする。
const warned = new Set<string>();
function warnOnce(message: string): void {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[theme] ${message}`);
}

/**
 * `.site` の `footer.links` を読み、リンク先の URL まで解決して返す。
 * 形の合わない項目・公開されていないページ・危険な URL は警告して捨てる (ビルドは止めない)。
 */
export function footerLinks(structure: SiteStructure, titleToSlug: Map<string, string>): FooterLink[] {
  const section = (structure as Record<string, unknown>).footer;
  if (section === undefined) return [];
  const links = (section as { links?: unknown } | null)?.links;
  if (!Array.isArray(links)) {
    warnOnce('.site の footer は "links:" の配列を持つ形で書いてください。footer を無視します。');
    return [];
  }

  const result: FooterLink[] = [];
  links.forEach((item, i) => {
    if (!isRawLink(item)) {
      warnOnce(`.site の footer.links[${i}] を無視します: { label, page } か { label, href } の形で書いてください。`);
      return;
    }
    // navHref が Cosense のタイトル → URL の解決と、危険な URL の除外をする。解決できないと "#" を返す。
    const href = navHref(item, titleToSlug);
    if (href === "#") {
      warnOnce(`.site の footer.links[${i}] (${item.label}) を無視します: 公開されていないページか、使えない URL です。`);
      return;
    }
    result.push({ label: item.label, href });
  });
  return result;
}

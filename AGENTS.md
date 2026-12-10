# AGENTS.md

このリポジトリで作業する AI エージェントと人間のための案内です。

このリポジトリは、公開中の [Cosense](https://scrapbox.io) (旧 Scrapbox) プロジェクトを [cosense-site-kit](https://github.com/shinyaoguri/cosense-site-kit) で静的サイトにするものです。見た目と URL の構造を決めるテーマは `theme/` にあり、自由に書き換えられます。

## いちばん大事な原則

cosense-site-kit では **Cosense が CMS** です。次の 3 つを守ってください。破ると、サイトの中身を Cosense で編集できなくなり、cosense-site-kit を使う意味が失われます。

1. **コンテンツは Cosense に書く。** ページの本文・お知らせ・メンバー一覧のようなデータは、すべて Cosense のページに置く
2. **サイトの構造も Cosense に書く。** ナビ・ホームに出すページ・記事一覧の条件・ページごとのテンプレート指定は、Cosense の `.site` ページ (`code:site.yaml`) で宣言する
3. **リポジトリに書くのは「どう見せるか」だけ。** URL の構造・テンプレート・見た目 (CSS)・Cosense のデータの読み方

迷ったら「この変更のあと、サイトの持ち主はブラウザで Cosense を編集するだけで中身を更新できるか」を考えてください。できないなら、置き場が間違っています。

## どこに何を書くか

| 書きたいもの | 置き場 | 置いてはいけない場所 |
|---|---|---|
| ページの本文 | Cosense のページ (`#publish` を付ける) | `theme/`・`src/pages/`・Markdown ファイル |
| ナビ・ホームに出すページ・記事一覧の条件 | Cosense の `.site` ページ (`code:site.yaml`) | テンプレートへの直書き |
| テーマ独自のサイト全体の設定 (例: フッターのリンク) | `.site` にテーマ独自のセクションを足す (例: `theme/lib/footer.ts`) | テンプレートへの直書き |
| 一覧で見せる構造化データ (例: メンバー・業績) | Cosense のページ内の `code:<名前>.yaml` ブロック + `theme/lib/` のパーサ | テーマ内の配列・JSON |
| ページごとに違う見た目 | `theme/templates/` にテンプレートを足し、Cosense 側で `#template/<名前>` を付ける | slug やタイトルでの分岐 |
| URL の構造 (新しい一覧ページなど) | `theme/index.ts` の `injectRoute` | `src/pages/` |
| 見た目 | `theme/styles/global.css` (まず `:root` の CSS 変数) と `theme/components/` | — |
| UI の文言 (「Recent posts」など) | テンプレート内でよい。サイトの持ち主に変えさせたいものはテーマのオプションか `.site` のセクションにする | — |
| サイト名・公開 URL・Cosense のプロジェクト名 | `cosense.config.ts` と GitHub のリポジトリ変数 `COSENSE_PROJECT` | テンプレートへの直書き |

## よくある依頼と進め方

AI エージェントは Cosense を直接編集できないことが多いはずです。その場合、Cosense 側の作業は**手順と、貼り付ける本文 (Cosense 記法) を利用者に示して**やってもらいます。テーマのコードで代わりを作らないでください。

- **「About ページを作って」「この文章を直して」**
  Cosense にページを作り (または開いて)、本文を書いて `#publish` を付けてもらう。ナビに出すなら `.site` の `nav:` に `{ label: "About", page: "About" }` を足してもらう。テーマは触らない。URL はページタイトルから作られる (`About` → `/About`、空白は `_`)。別の URL にしたいときは、そのページに `#slug/about` のようなタグを付けてもらう
- **「ナビにリンクを足して」「ホームに出すページを変えて」**
  `.site` の `nav:` / `home:` / `featured:` / `posts:` を書き換えてもらう。テーマは触らない
- **「メンバー一覧 (業績・作品集など) を作って」**
  1. データの形を決め、Cosense のページ (例: `Members`) に `code:members.yaml` ブロックとして書いてもらう
  2. そのブロックを読んで検証するパーサを `theme/lib/` に書く ([cosense-theme-lab の `theme/lib/members.ts`](https://github.com/shinyaoguri/cosense-theme-lab/blob/main/theme/lib/members.ts) が実例)。YAML の解析に `yaml` パッケージを使うなら、フレームワーク経由で `node_modules` に入っていても `package.json` の `dependencies` に足す (直接 import するものは自分の依存として書く)
  3. 表示するテンプレートを `theme/templates/` に足し、`_dispatcher.astro` の `TEMPLATES` に登録する
  4. Cosense 側でそのページに `#template/members` を付けてもらう
- **「記事一覧ページ (/posts) を作って」**
  `theme/index.ts` に `injectRoute` を 1 行足し、`theme/templates/` に一覧のテンプレートを書く。どのページを載せるかは `.site` の `posts.tag` を `hasTag()` で判定する。`sitemap.xml.ts` にも URL を足す
- **「デザインを変えて」「ダークモードにして」**
  `theme/styles/global.css` の `:root` の変数から変え、必要なら `theme/components/` のマークアップを変える
- **「特定のページだけレイアウトを変えて」**
  テンプレートを足して Cosense 側で `#template/<名前>` を付けてもらう。テンプレートの中で slug やタイトルを見て分岐しない

## `theme/` の地図

| パス | 役割 |
|---|---|
| `theme/index.ts` | テーマの入口。URL とテンプレートの対応 (`injectRoute`) とテーマのオプション |
| `theme/templates/_dispatcher.astro` | Cosense の各ページにどのテンプレートを当てるか |
| `theme/templates/page.astro` | 既定のページテンプレート |
| `theme/templates/home.astro` | ホーム (`.site` の `home` / `featured` / `posts` を読む) |
| `theme/templates/tag.astro` | タグ一覧 (`/tags/<tag>`) |
| `theme/templates/404.astro` | 404 ページ |
| `theme/templates/*.xml.ts`・`robots.txt.ts` | sitemap・RSS・robots.txt |
| `theme/components/Layout.astro` | 全ページ共通の枠と `<head>` (SEO・共有用のメタ情報) |
| `theme/components/Header.astro`・`Footer.astro`・`PageList.astro` | ヘッダー・フッター・ページ一覧 |
| `theme/lib/` | Cosense のデータを読む関数 (`footer.ts` は `.site` のテーマ独自セクションを読む実例) |
| `theme/styles/global.css` | 見た目 |
| `theme/virtual/*.d.ts` | virtual module の型 |

## コードを書くときに守ること

フレームワークが用意した部品を使ってください。自前で書き直すと、cosense-site-kit が面倒を見ている細かい規則を取りこぼします。

- 本文の描画は `PageContent` (`@cosense-site-kit/theme-utils/components/PageContent.astro`) に任せる。Cosense の記法を自前で描画し直さない
- 日付は `PageMeta` で出す。`<time>` を直接書かない (`#no-date` の付いたページで日付を隠す処理が入っている)
- タグの判定は `hasTag()` を使う。`tags.includes()` を使わない (大文字小文字を区別しない判定が入っている)
- タグから URL を作るときは `isPublicTag()` を通す (`#publish` のような制御タグや URL にできないタグを除く)
- サイト内のリンクは `path(slug)` で、`.site` の nav 項目は `navHref()` で作る。`"/about"` のような直書きをしない (サブパスで公開したサイトで壊れる)
- Cosense のページタイトルや slug をテンプレートに直書きしない。どのページかは `.site` で指定させる
- `src/pages/` を作らない・Markdown や MDX のコンテンツを置かない・`src/content.config.ts` に Cosense 以外のコレクションを足さない
- Cosense の API を直接呼ばない。データは `getCollection("pages")`・`virtual:cosense-site-kit/site`・`loadStructure()` から受け取る

## API の調べ方

cosense-site-kit は新しい小さなフレームワークなので、記憶に頼らず、インストールされている版を正本として調べてください。

- 関数と型: `node_modules/@cosense-site-kit/theme-utils/dist/index.d.ts`・`node_modules/@cosense-site-kit/core/dist/index.d.ts`
- 共有コンポーネント (`PageContent`・`PageMeta`・`Backlinks`・`Related` など): `node_modules/@cosense-site-kit/theme-utils/src/components/`
- ページのデータの形 (`entry.data`): `node_modules/@cosense-site-kit/core/dist/index.d.ts` の `CosenseSitePage`
- テーマの作り方の解説: [docs/THEMES.md](https://github.com/shinyaoguri/cosense-site-kit/blob/main/docs/THEMES.md)
- 公式テーマの実装 (検索・目次・ダークスキンなどを足したいときの参考): [packages/theme-default/src](https://github.com/shinyaoguri/cosense-site-kit/tree/main/packages/theme-default/src)

## 動かし方と確かめ方

`COSENSE_PROJECT` に公開 Cosense プロジェクト名を入れて実行します。

```bash
COSENSE_PROJECT=<プロジェクト名> npm run fetch    # Cosense からページを取得 → .cosense-cache/
COSENSE_PROJECT=<プロジェクト名> npm run dev      # http://localhost:4321
COSENSE_PROJECT=<プロジェクト名> npm run build    # 取得 + ビルド → dist/
COSENSE_PROJECT=<プロジェクト名> npm run doctor   # ナビの参照切れや draft の漏れなどを検査
COSENSE_PROJECT=<プロジェクト名> npm run check    # 置き場・型・ビルド結果の検査 (先に fetch しておく)
```

変更を終える前に、`npm run check` が通り、`npm run doctor` に失敗 (fail) が無いことを確かめてください。どちらも pull request の CI で同じものが走ります。

`npm run check` (`scripts/check.mjs`) が見るのは次の 3 つです。落ちたら、検査を緩めるのではなく、メッセージに従って置き場や書き方を直してください。

- コンテンツの置き場: `src/pages/` が無い・`src/` と `theme/` に Markdown / MDX が無い・コレクションが Cosense のものだけ
- 型チェック: `astro check`
- ビルド結果: 必須の出力 (`index.html`・`404.html`・`sitemap.xml`・`robots.txt`・`feed.xml`) がそろっている・サイト内リンクがサブパス公開で壊れない

ルートを意図して外した・足したときだけ、`scripts/check.mjs` の `REQUIRED_OUTPUTS` を合わせて直します。

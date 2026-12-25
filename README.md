# cosense-theme-starter

公開中の [Cosense](https://scrapbox.io) (旧 Scrapbox) プロジェクトを静的サイトにする [cosense-site-kit](https://github.com/shinyaoguri/cosense-site-kit) の、**見た目を一から自分で作るためのテンプレート**です。テーマのコードは `theme/` に最小限の骨組みだけが入っていて、構造も見た目も自由に書き換えられます。

- **書くのは Cosense** — `#publish` を付けたページがサイトのページになり、ナビやホームの構成も Cosense の `.site` ページで決まります
- **リポジトリに書くのは見せ方だけ** — URL の構造・テンプレート・CSS
- **AI と開発する前提** — `AGENTS.md` が「どこに何を書くか」を AI に伝え、`npm run check` が置き場の誤りを検出します
- **ビルドとデプロイは GitHub Actions** — 1 日 2 回の自動再ビルドで、Cosense の編集がサイトに反映されます

> 非公式のコミュニティ製ツールです。Cosense およびその運営会社とは関係ありません。

このリポジトリ自身がライブデモで、Cosense プロジェクト [cosense-theme-default](https://scrapbox.io/cosense-theme-default/) の中身を <https://shinyaoguri.github.io/cosense-theme-starter/> に公開しています。

---

## どのテンプレートを使うか

| テンプレート | テーマのコード | 向いている人 |
|---|---|---|
| [cosense-theme-default](https://github.com/shinyaoguri/cosense-theme-default) | 持たない (npm から読み込む) | 公式テーマをそのまま使い、改善に自動で追従したい |
| [cosense-theme-lab](https://github.com/shinyaoguri/cosense-theme-lab) | 研究室サイト用の完成テーマを同梱 | 研究室サイトを作りたい |
| **cosense-theme-starter (これ)** | **最小の骨組みだけを同梱** | 構造も見た目も自分で決めたい / 自作テーマを配りたい |

テーマのコードを持つと自由に書き換えられる代わりに、公式テーマの改善 (`npm update`) は自動では届きません。フレームワーク (`@cosense-site-kit/*`) の更新は届きます。

---

## いちばん大事な考え方

cosense-site-kit では **Cosense が CMS** です。

1. **コンテンツは Cosense に書く** — ページの本文も、メンバー一覧のようなデータも
2. **サイトの構造も Cosense に書く** — ナビ・ホームに出すページ・記事一覧・ページごとのテンプレート指定は `.site` ページで
3. **リポジトリに書くのは「どう見せるか」だけ** — URL の構造・テンプレート・CSS・Cosense のデータの読み方

テーマに本文を直書きすると、サイトの中身を Cosense で編集できなくなります。「どこに何を書くか」の対応表と、よくある依頼 (About ページ・メンバー一覧・記事一覧など) の進め方は **[AGENTS.md](AGENTS.md)** にまとめてあります。Claude Code・Codex・Cursor などの AI エージェントは、このファイルを読んでから作業します。

---

## 公開までの手順 (ブラウザだけ)

### 0. 必要なもの

- **公開設定の Cosense プロジェクト** — `https://scrapbox.io/<プロジェクト名>/` がログインなしで開けること
- **GitHub アカウント**

### 1. テンプレートから自分のリポジトリを作る

このページ右上の **「Use this template」→「Create a new repository」**。リポジトリ名が公開 URL の一部になります (`my-site` → `https://<ユーザー名>.github.io/my-site/`)。公開範囲は **Public** を選びます (GitHub Pages を無料で使うため)。

### 2. Cosense のプロジェクトを指定する

作ったリポジトリの **Settings → Secrets and variables → Actions → Variables タブ → 「New repository variable」** で、次を登録します。

| Name | Value |
|---|---|
| `COSENSE_PROJECT` | Cosense のプロジェクト名 (URL `scrapbox.io/<ここ>/` の部分) |

未設定のままだと、ビルドは「`COSENSE_PROJECT` が未設定」というメッセージで止まります。公開 URL・サイト名 (リポジトリ名)・フッターの著作者 (リポジトリの所有者) は自動で決まります。

### 3. GitHub Pages を有効にする

**Settings → Pages → Build and deployment → Source** を **「GitHub Actions」** にします。

### 4. 最初のビルドを実行する

**Actions** タブ → **「Build and deploy」** → **「Run workflow」**。緑のチェックが付けば、`https://<ユーザー名>.github.io/<リポジトリ名>/` で公開されています。以降は 1 日 2 回自動で再ビルドされます。

### 5. Cosense 側でページを用意する

- 公開したいページに **`#publish`** を付ける (付いていないページは出ません。`#draft` を付けると除外)
- タイトル **`.site`** のページを作り、`code:site.yaml` ブロックでナビやホームを宣言する:

```
code:site.yaml
 home:
   page: "Home"
 nav:
   - { label: "About",  page: "About" }
   - { label: "GitHub", href: "https://github.com/you" }
 posts:
   tag: "post"
   limit: 10
 footer:
   links:
     - { label: "GitHub", href: "https://github.com/you" }
```

`home` / `nav` / `posts` は cosense-site-kit 共通の項目で、`footer` はこのテンプレートのテーマが独自に読む項目です (`theme/lib/footer.ts`)。`.site` の全項目は cosense-site-kit の [`.site` ページ](https://github.com/shinyaoguri/cosense-site-kit/blob/main/docs/guide/site-page.md)、ページのタグ (`#slug/…`・`#no-date`・`#template/…` など) は [Cosense での書き方](https://github.com/shinyaoguri/cosense-site-kit/blob/main/docs/guide/writing.md) を参照してください。

---

## テーマを作る

### どこを書き換えると何が変わるか

| 変えたいもの | 書き換える場所 |
|---|---|
| 色・文字・余白 | `theme/styles/global.css` (まず `:root` の CSS 変数) |
| ヘッダー・フッター・全ページ共通の枠 | `theme/components/` |
| ページの並べ方 | `theme/templates/page.astro` |
| ホームの構成 | `theme/templates/home.astro` (何を出すかは `.site` で決まる) |
| ページごとに違う見た目 | `theme/templates/` にテンプレートを足して `_dispatcher.astro` に登録し、Cosense 側で `#template/<名前>` を付ける |
| URL の構造 (新しい一覧ページなど) | `theme/index.ts` の `injectRoute` |
| テーマ独自の設定やデータの読み方 | `theme/lib/` (`.site` のセクションや `code:*.yaml` ブロックを読む) |

本文の描画・日付・タグの判定・リンクの組み立ては `@cosense-site-kit/theme-utils` の部品に任せています。自前で書き直さないでください (`#no-date` の尊重やサブパス公開への対応を取りこぼします)。詳しくは [AGENTS.md](AGENTS.md) の「コードを書くときに守ること」へ。

検索・目次・ダークスキン・画像のライトボックスなどが欲しくなったら、公式テーマの実装 ([packages/theme-default/src](https://github.com/shinyaoguri/cosense-site-kit/tree/main/packages/theme-default/src)) から持ってくるのが早道です。テーマの作り方の全体は [THEMES.md](https://github.com/shinyaoguri/cosense-site-kit/blob/main/docs/THEMES.md) にあります。

### ローカルで開発する

Node.js 22 以上と Git が要ります。

```bash
git clone https://github.com/<ユーザー名>/<リポジトリ名>.git
cd <リポジトリ名>
npm install
export COSENSE_PROJECT=<Cosense のプロジェクト名>
npm run fetch     # Cosense からページを取得 → .cosense-cache/
npm run dev       # http://localhost:4321/
```

`npm run dev` は取得済みの内容を表示します。Cosense の編集を反映したいときは、もう一度 `npm run fetch` を実行します。

push する前に次の 2 つを通してください。pull request の CI でも同じものが走ります。

```bash
npm run doctor    # ナビの参照切れ・draft の漏れ・公開 0 件などを検査
npm run check     # 置き場 (src/pages/ や Markdown が無いか)・型・ビルド結果を検査
```

`npm run check` が落ちたら、検査を緩めるのではなく、メッセージに従って置き場や書き方を直してください。

### テーマを配る

自作したテーマを他の人に使ってもらうなら、このリポジトリと同じ形 (`theme/` を同梱した template リポジトリ) で公開できます。名前は `cosense-theme-<名前>`、リポジトリのトピックに `cosense-theme` を付けると見つけてもらいやすくなります。

---

## 異常の通知

定時ビルドは、公開の前に `cosense-site doctor` でサイトを検査します。公開 0 件やナビの参照切れのような壊れた状態なら公開を止め、サイトは前回の内容のまま残ります。

問題 (公開は止めない警告も含む) が見つかると、**自分のリポジトリに `site-health` ラベルの Issue** が立ち、GitHub からメールが届きます (追加の設定は要りません)。Issue には何が起きたかと直し方が書かれています。直したあとは、次の定時ビルド (または手動の Run workflow) で自動的に閉じます。

- 通知を受け取るには、Issues が有効になっている必要があります (Settings → General → Features → Issues。既定で有効)
- 通知が要らない場合は `.github/workflows/build.yml` の `notify` job を消します
- **以前にこのテンプレートから作ったリポジトリ**には自動では入りません。[既存のリポジトリで有効にする手順](https://github.com/shinyaoguri/cosense-site-kit/blob/main/docs/guide/deploy.md#既存のリポジトリで有効にする) に沿って `build.yml` を直してください

---

## 依存の自動更新

cosense-site-kit と Astro の新しいバージョンは、Dependabot が毎日確認して PR を立てます。CI (取得 → `doctor` → `check`) が通った PR は自動でマージされ、次の定時ビルドでサイトに反映されます。失敗した PR は残るので、内容を確認してください。自動マージを止めたいときは `.github/workflows/ci.yml` の `automerge` job を消します。

---

## ファイルの早見表

| ファイル | 役割 |
|---|---|
| `theme/` | テーマ (見せ方のすべて) |
| `cosense.config.ts` | データソース (`COSENSE_PROJECT`)・公開ルール (`#publish` など)・slug の決め方・公開先 |
| `astro.config.ts` | テーマのオプション (サイト名・著作者表示) |
| `src/content.config.ts` | Cosense のページを取り込むコレクション (これ以外を足さない) |
| `scripts/check.mjs` | `npm run check` の中身 |
| `AGENTS.md` | AI エージェントと人間のための「どこに何を書くか」 |
| `.github/workflows/build.yml` | 取得 → 検査 (`doctor`) → ビルド → GitHub Pages へのデプロイ → 異常の通知 (手動 + 1 日 2 回) |
| `.github/workflows/ci.yml`・`.github/dependabot.yml` | PR ごとの検証と、依存更新の自動マージ |
| Cosense の `.site` ページ | ナビ・ホーム・記事一覧などのサイトの構造 |

---

## うまくいかないとき

- **ビルドが失敗する** — `site-health` ラベルの Issue か、実行ページの Summary に原因と直し方が出る
- **ページが出ない** — 公開したいページに `#publish` が付いているか、変数 `COSENSE_PROJECT` がプロジェクト名と一致しているかを確認する。`npm run doctor` で診断できる
- **ビルドが「COSENSE_PROJECT が未設定」で止まる** — 手順 2 の変数を登録する
- **ビルドは成功するのに 404** — Pages の公開元が「GitHub Actions」になっているか (手順 3) を確認する
- **リンクや CSS が壊れる** — サイト内リンクを `path()` / `navHref()` を通さずに書いていないか。`npm run check` が検出する
- **ナビが出ない** — `.site` の `code:site.yaml` のキー名とインデントを確認する。打ち間違いはビルド時に警告が出る

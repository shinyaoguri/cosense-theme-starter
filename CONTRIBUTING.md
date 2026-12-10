# CONTRIBUTING.md

このファイルは **cosense-theme-starter というテンプレートそのもの**のメンテナ向けです。テンプレートから作ったリポジトリでは消して構いません。

## 何をどこに書くか

- `AGENTS.md`・`README.md`・`theme/` の冒頭コメントは、**テンプレートの利用者 (とその AI エージェント) に配られる**。このリポジトリのメンテナンスにしか関係しないこと (ブランチの運用・デモの設定など) はここ (`CONTRIBUTING.md`) に書く
- 骨組みに足すのは「どのテーマにも要る最小限」だけ。検索・目次・ダークスキンなどの読み物系の機能は入れず、公式テーマ (cosense-site-kit の `packages/theme-default`) を参照先として案内する

## 検査 (`scripts/check.mjs`) に入れるもの

利用者がデザインを作り直しても成り立つ、**特定のマークアップに依存しない検査だけ**を入れる。`#no-date` で日付が消えるかのような描画の確認は、骨組みのクラス名や構造に依存し、作り直した途端に壊れて消されるだけなので入れない (骨組みでの確認結果は #2 の本文に残してある)。

## 公式テーマへの追従

骨組みのテンプレートは cosense-site-kit の `packages/theme-default/src` を基準にしている。theme-default 側で配線の修正 (新しいヘルパーへの置き換え、取りこぼしの修正など) が入ったら、骨組みにも同じ修正が要るかを確かめる。

## デモ

デモサイトは、公開 Cosense プロジェクト `cosense-theme-default` を中身として使う (リポジトリ変数 `COSENSE_PROJECT=cosense-theme-default`)。手元で確かめるときも同じ値を使う。

```bash
COSENSE_PROJECT=cosense-theme-default npm run build
```

## 進め方

- GitHub Flow: `main` から `<type>/<短い説明>` のブランチを切って PR を出す
- コミットと PR タイトルは Conventional Commits (`feat:` / `fix:` / `docs:` / `chore:` / `ci:` など)。squash merge

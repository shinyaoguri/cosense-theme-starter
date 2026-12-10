import { defineCollection } from "astro:content";
import { cosenseLoader, cosenseSchema } from "@cosense-site-kit/astro";

// サイトのコンテンツは Cosense から取り込むこの `pages` コレクションだけ。
// Markdown などの別のコレクションを足すと、サイトの中身が Cosense とリポジトリに分かれて
// Cosense で編集できなくなる。足さないこと (AGENTS.md)。
const pages = defineCollection({
  loader: cosenseLoader({ configFile: "./cosense.config.ts" }),
  schema: cosenseSchema,
});

export const collections = { pages };

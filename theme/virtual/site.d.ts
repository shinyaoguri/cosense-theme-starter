// cosense-site-kit が提供する virtual module の型 (cosense.config.ts の site ブロック)。
declare module "virtual:cosense-site-kit/site" {
  export interface CosenseSiteInfo {
    title: string;
    description?: string;
    baseUrl: string;
    lang: string;
    base: string;
    /** ファビコンの URL (ホームなどのページのアイコンをローカルに保存したもの)。 */
    icon?: string;
  }
  const site: CosenseSiteInfo;
  export default site;
}

// theme/index.ts が提供する virtual module の型。index.ts の ThemeOptions を変えたらここも合わせる。
declare module "virtual:theme/options" {
  export interface ThemeRuntimeOptions {
    siteTitle?: string;
    copyright?: string;
    copyrightUrl?: string;
  }
  const options: ThemeRuntimeOptions;
  export default options;
}

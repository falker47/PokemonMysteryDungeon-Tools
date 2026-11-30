// Types for lang.js, for the Save Editor's TypeScript check.
export declare const LANG_KEY: 'pmd-tools:lang'
export declare const LANGUAGE_NAMES: Readonly<Record<'en' | 'it' | 'de' | 'es' | 'fr', string>>
export declare function storedLang(): string | null
export declare function saveLang(lang: string): void
export declare function readLang<T extends string>(supported: readonly T[]): T
export declare function shellText(lang: string): {
  tools: string
  language: string
  source: string
  disclaimer: string
}

// Types for ToolNav.jsx, for the Save Editor's TypeScript check.
export declare const PAGES_SITE: string

export interface ToolNavProps {
  current: 'save-editor' | 'reverse-quiz'
  language: string
  languages: readonly string[]
  onLanguageChange: (lang: string) => void
}

export declare function ToolNav(props: ToolNavProps): JSX.Element

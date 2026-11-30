/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            // Mapped onto shared/tokens.css; the -rgb channels keep modifiers like bg-dungeon-dark/85.
            colors: {
                'dungeon-dark': 'rgb(var(--pmd-night-rgb) / <alpha-value>)',
                'dungeon-panel': 'rgb(var(--pmd-stone-hi-rgb) / <alpha-value>)',
                'dungeon-accent': 'rgb(var(--pmd-rune-rgb) / <alpha-value>)',
                'dungeon-text': 'rgb(var(--pmd-text-rgb) / <alpha-value>)',
            },
            fontFamily: {
                sans: ['var(--pmd-font-body)'],
                pixel: ['var(--pmd-font-pixel)'],
            },
        },
    },
    plugins: [],
}

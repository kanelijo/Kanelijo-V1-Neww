import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: [
                    "var(--font-inter)",
                    "-apple-system",
                    "BlinkMacSystemFont",
                    '"SF Pro Display"',
                    '"SF Pro Text"',
                    '"Helvetica Neue"',
                    "Arial",
                    "sans-serif",
                ],
                brand: [
                    "var(--font-inter)",
                    "-apple-system",
                    "BlinkMacSystemFont",
                    '"SF Pro Display"',
                    "sans-serif",
                ],
            },
            colors: {
                canvas: "var(--bg-canvas)",
                surface: "var(--bg-surface)",
                "surface-elevated": "var(--bg-surface-elevated)",
                glass: "var(--bg-glass)",
                primary: "var(--text-primary)",
                secondary: "var(--text-secondary)",
                background: "var(--bg-canvas)",
                foreground: "var(--text-primary)",
                mango: {
                    gold: "#FF9F0A",
                    amber: "#FFB340",
                    coral: "#FF6B4A",
                    rose: "#FF375F",
                    plum: "#AF52DE",
                },
            },
            borderColor: {
                subtle: "var(--border-subtle)",
                strong: "var(--border-strong)",
                glass: "var(--border-glass)",
            },
            boxShadow: {
                bento: "var(--shadow-bento)",
                glass: "var(--shadow-glass)",
                mango: "0 10px 28px -10px rgba(255, 107, 74, 0.65)",
            },
        },
    },
    plugins: [],
};
export default config;

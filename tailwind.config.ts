import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vanilla: {
          DEFAULT: "#F3E3B2",
          soft: "#F8EECB",
          deep: "#E4D094",
        },
        darkgreen: {
          DEFAULT: "#46462A",
          soft: "#6B6B48",
          faint: "#8F8F6E",
        },
        bloodred: {
          DEFAULT: "#74070D",
          bright: "#9C1219",
          deep: "#570409",
        },
        bean: {
          DEFAULT: "#310F10",
          soft: "#4A1B1C",
        },
        // Skin accent hooks — resolved per-profile via [data-skin] CSS vars
        skin: {
          bar: "var(--skin-bar)",
          accent: "var(--skin-accent)",
          surface: "var(--skin-surface)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        pixel: ["var(--font-pixel)", "monospace"],
      },
      boxShadow: {
        // Skeuomorphic bevels: light top-left, dark bottom-right (and inverse)
        bevel:
          "inset 1px 1px 0 0 rgba(255,255,255,0.65), inset -1px -1px 0 0 rgba(49,15,16,0.55)",
        "bevel-deep":
          "inset 2px 2px 0 0 rgba(255,255,255,0.65), inset -2px -2px 0 0 rgba(49,15,16,0.55)",
        pressed:
          "inset 1px 1px 0 0 rgba(49,15,16,0.55), inset -1px -1px 0 0 rgba(255,255,255,0.5)",
        window: "4px 4px 0 0 rgba(49,15,16,0.9)",
        "window-lg": "8px 8px 0 0 rgba(49,15,16,0.85)",
      },
      backgroundImage: {
        "titlebar-lines":
          "repeating-linear-gradient(90deg, transparent 0 3px, rgba(243,227,178,0.18) 3px 4px)",
      },
    },
  },
  plugins: [],
};
export default config;

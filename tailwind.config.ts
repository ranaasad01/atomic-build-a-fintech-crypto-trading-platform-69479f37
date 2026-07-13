import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#020617",
        foreground: "#F8FAFC",
        card: "#0E1223",
        muted: "#1A1E2F",
        "muted-foreground": "#94A3B8",
        border: "#1E2A3A",
        accent: "#00D4AA",
        "accent-orange": "#F7931A",
        destructive: "#E84142",
        success: "#00D4AA",
        primary: "#0F172A",
        secondary: "#1E293B",
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-mesh":
          "radial-gradient(ellipse 80% 50% at 20% -10%, rgba(0,212,170,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 110%, rgba(247,147,26,0.06) 0%, transparent 60%)",
      },
      animation: {
        "ticker-scroll": "tickerScroll 30s linear infinite",
        "pulse-teal": "pulse-teal 2s ease-in-out infinite",
        shimmer: "shimmer 1.5s infinite",
        "flash-green": "flashGreen 0.6s ease-out",
        "flash-red": "flashRed 0.6s ease-out",
      },
      boxShadow: {
        "glow-teal":
          "0 0 20px rgba(0,212,170,0.15), 0 0 60px rgba(0,212,170,0.05)",
        "glow-orange":
          "0 0 20px rgba(247,147,26,0.15), 0 0 60px rgba(247,147,26,0.05)",
        card: "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -8px rgba(0,0,0,0.3)",
        "card-hover":
          "0 1px 2px rgba(0,0,0,0.04), 0 16px 40px -8px rgba(0,0,0,0.4)",
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
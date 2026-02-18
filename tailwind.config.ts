import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background))",
        foreground: "rgb(var(--foreground))",
        panel: "rgb(var(--panel))",
        panelBorder: "rgb(var(--panel-border))",
        accent: "rgb(var(--accent))",
        accentSoft: "rgb(var(--accent-soft))",
        success: "rgb(var(--success))",
        danger: "rgb(var(--danger))",
        warning: "rgb(var(--warning))",
      },
      boxShadow: {
        glow: "0 0 30px rgba(99,102,241,0.25)",
        soft: "0 10px 30px rgba(0,0,0,0.35)",
      },
      borderRadius: {
        "2xl": "1.25rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseBorder: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(239,68,68,0.45)" },
          "50%": { boxShadow: "0 0 0 8px rgba(239,68,68,0.0)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-4px)" },
          "40%": { transform: "translateX(4px)" },
          "60%": { transform: "translateX(-3px)" },
          "80%": { transform: "translateX(3px)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
        pulseBorder: "pulseBorder 2.2s ease-in-out infinite",
        shake: "shake 0.35s ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;

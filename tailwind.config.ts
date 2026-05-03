import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
      colors: {
        ink: "#0a0a0a",
        bone: "#f5f5f5",
        blood: "#dc2626",
        ember: "#ef4444",
        ash: "#18181b",
        smoke: "#27272a",
        steel: "#3f3f46",
      },
      keyframes: {
        pulseRed: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(220,38,38,0.4)" },
          "50%": { boxShadow: "0 0 0 6px rgba(220,38,38,0)" },
        },
      },
      animation: {
        pulseRed: "pulseRed 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

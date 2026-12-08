import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#0A149B", deep: "#050A5E", signal: "#3F4FE8", mist: "#EEF0FF", ink: "#0B1030" },
      },
      fontSize: {
        xs: ["0.9375rem", { lineHeight: "1.35rem" }],
        sm: ["1.0625rem", { lineHeight: "1.625rem" }],
      },
      fontFamily: { display: ["var(--font-display)", "sans-serif"], sans: ["var(--font-body)", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;

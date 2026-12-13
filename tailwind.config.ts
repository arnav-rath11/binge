import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: {
    extend: {
      colors: {
        ink: "#0f0b22", panel: "#1b1539", line: "#342b66", cream: "#f5f3ff", mist: "#aea8d4",
        violet: "#8b6cff", coral: "#ff6b81", sun: "#ffc25c",
        amber: "#ffc25c",
      },
      fontFamily: { sans: ["Outfit Variable", "system-ui", "Segoe UI", "sans-serif"] },
      backgroundImage: { dusk: "linear-gradient(100deg,#8b6cff 0%,#ff6b81 62%,#ffc25c 100%)" },
    },
  },
  plugins: [],
};
export default config;

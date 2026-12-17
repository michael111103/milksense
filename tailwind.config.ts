import type { Config } from "tailwindcss";

/** MilkSense by forMama: palet susu hangat + coral forMama. */
export default {
  content: ["./src/**/*.{ts,tsx}"],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        milk: "#FBF7F2",
        cream: "#F3ECE3",
        ink: { DEFAULT: "#3A3340", soft: "#6F6676" },
        coral: { DEFAULT: "#E97161", deep: "#C9564A", soft: "#F7D5D1", wash: "#FCEDEA" },
        sage: { DEFAULT: "#D5D8C7", deep: "#5F6B4E" },
        sky: { DEFAULT: "#DFE9EB", deep: "#3F6670" },
        alert: { DEFAULT: "#A8382B", wash: "#FBE7E3" },
        amber: { DEFAULT: "#8A5A12", wash: "#FBF0DC" },
      },
      fontFamily: {
        sans: ['"Jost Variable"', "Jost", "system-ui", "sans-serif"],
        serif: ['"Fraunces Variable"', "Fraunces", "Georgia", "serif"],
      },
      maxWidth: { app: "560px" },
    },
  },
  plugins: [],
} satisfies Config;

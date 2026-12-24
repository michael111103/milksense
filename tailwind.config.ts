import type { Config } from "tailwindcss";

/** MilkSense: putih susu yang sejuk, tinta biru tua, teal laguna, aksen aprikot. Tombol liquid glass. */
export default {
  content: ["./src/**/*.{ts,tsx}"],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        milk: "#F4F6F9",
        cream: "#E8EDF3",
        ink: { DEFAULT: "#131A2E", soft: "#586079" },
        coral: { DEFAULT: "#127C7A", deep: "#0B5C5B", soft: "#BFE3DF", wash: "#E7F4F2" },
        apricot: { DEFAULT: "#FF9F7A", soft: "#FFD9C7", wash: "#FFF1EA" },
        sage: { DEFAULT: "#D5D8C7", deep: "#5F6B4E" },
        sky: { DEFAULT: "#DCE8F5", deep: "#2F5D8C" },
        alert: { DEFAULT: "#A8382B", wash: "#FBE7E3" },
        amber: { DEFAULT: "#8A5A12", wash: "#FBF0DC" },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
        serif: ['"Plus Jakarta Sans Variable"', "system-ui", "sans-serif"],
      },
      maxWidth: { app: "560px" },
    },
  },
  plugins: [],
} satisfies Config;

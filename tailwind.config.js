/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#F97316",
          dark: "#EA580C",
          light: "#FDBA74",
        },
        background: "#FFFBF5",
        surface: "#FFFFFF",
        danger: "#EF4444",
        success: "#22C55E",
      },
      fontFamily: {
        sans: ["MPLUS1_400Regular"],
        "sans-light": ["MPLUS1_300Light"],
        "sans-medium": ["MPLUS1_500Medium"],
        "sans-semibold": ["MPLUS1_600SemiBold"],
        "sans-bold": ["MPLUS1_700Bold"],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./features/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#5B86E5",
        secondary: "#36D1DC",
        background: "#F0F4FA",
        surface: "#FFFFFF",
        text: {
          DEFAULT: "#353F50",
          light: "#7F8FA4",
          muted: "#A0AABF",
        },
        emotion: {
          stabil: "#81C784",
          cemas: "#FFB74D",
          lelah: "#E57373",
        },
        border: "#E2E8F4",
      },
      fontFamily: {
        body: ["DMSans-Regular"],
        bodyMedium: ["DMSans-Medium"],
        bodyBold: ["DMSans-Bold"],
        heading: ["PlayfairDisplay-Bold"],
      },
      borderRadius: {
        card: "16px",
        btn: "10px",
      },
    },
  },
  plugins: [],
};

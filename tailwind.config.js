/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        pastel: {
          blue: "var(--pastel-blue)",
          pink: "var(--pastel-pink)",
          green: "var(--pastel-green)",
          purple: "var(--pastel-purple)",
          yellow: "var(--pastel-yellow)",
          orange: "var(--pastel-orange)",
        },
        primary: "var(--primary)",
        secondary: "var(--secondary)",
      },
    },
  },
  plugins: [],
};



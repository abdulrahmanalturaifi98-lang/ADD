/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        card: "var(--card)",
        "card-elevated": "var(--card-elevated)",
        border: "var(--border)",

        "accent-primary": "var(--accent-primary)",
        "accent-secondary": "var(--accent-secondary)",

        "accent-green": "var(--accent-primary)",
        "accent-blue": "var(--accent-secondary)",

        "accent-orange": "var(--accent-protein)",
        "accent-yellow": "var(--accent-carb)",
        "accent-red": "var(--accent-danger)",

        "text-primary": "var(--text)",
        "text-secondary": "var(--text-secondary)",
        muted: "var(--muted)",
        "muted-soft": "var(--muted-soft)",
      },
      fontFamily: {
        cairo: ["Cairo", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 12px rgba(0, 0, 0, 0.08)",
        glow: "0 0 0 1px rgba(34, 197, 94, 0.1), 0 4px 16px rgba(34, 197, 94, 0.1)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
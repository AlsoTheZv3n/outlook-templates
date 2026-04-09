/** @type {import('tailwindcss').Config} */
// Design System: "The Architectural Canvas"
// Architectural canvas — light, depth, structural honesty.
// No borders. Surface tiers define hierarchy.
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      colors: {
        // Surface tiers — stacked sheets of frosted glass
        surface: {
          DEFAULT: "#f7f9fb",
          lowest:  "#ffffff",
          low:     "#f2f4f6",
          base:    "#eceef0", // surface-container
          high:    "#e6e8ea",
          highest: "#e0e3e5",
          inverse: "#2d3133",
        },
        // Brand
        primary: {
          DEFAULT:   "#00668a",
          container: "#38bdf8",
          fixed:     "#7bd0ff",
          on:        "#ffffff",
        },
        // Ink — typography (never use #000)
        ink: {
          DEFAULT: "#191c1e", // on-surface
          muted:   "#4a5560",
          soft:    "#6b7680",
          faint:   "#9aa3ac",
        },
        outline: "#bdc8d1",
      },
      fontSize: {
        // Editorial scale
        "display-lg": ["3.5rem",   { lineHeight: "1.04", letterSpacing: "-0.02em", fontWeight: "600" }],
        "display-md": ["2.5rem",   { lineHeight: "1.08", letterSpacing: "-0.02em", fontWeight: "600" }],
        "display-sm": ["1.875rem", { lineHeight: "1.15", letterSpacing: "-0.015em", fontWeight: "600" }],
        "title":      ["1.125rem", { lineHeight: "1.35", letterSpacing: "-0.005em", fontWeight: "600" }],
        "body-md":    ["0.875rem", { lineHeight: "1.55" }],
        "body-sm":    ["0.8125rem", { lineHeight: "1.5" }],
        "label-md":   ["0.75rem",  { lineHeight: "1.1", letterSpacing: "0.02em" }],
        "label-sm":   ["0.6875rem", { lineHeight: "1.1", letterSpacing: "0.04em" }],
      },
      borderRadius: {
        "btn": "0.75rem",  // rounded-md per spec
        "card": "1rem",
        "field": "0.625rem",
        "tag": "0.25rem",  // rounded-sm per spec
      },
      boxShadow: {
        // Cloud shadow — tint of on-surface, never harsh
        cloud:       "0 20px 25px -5px rgba(25, 28, 30, 0.04), 0 10px 10px -5px rgba(25, 28, 30, 0.02)",
        "cloud-lg":  "0 30px 60px -15px rgba(25, 28, 30, 0.08), 0 15px 25px -10px rgba(25, 28, 30, 0.04)",
        "focus-glow":"0 0 0 4px rgba(56, 189, 248, 0.28)",
      },
      backdropBlur: {
        glass: "12px",
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #00668a 0%, #38bdf8 100%)",
        "gradient-primary-soft": "linear-gradient(135deg, rgba(0,102,138,0.08) 0%, rgba(56,189,248,0.10) 100%)",
      },
    },
  },
  plugins: [],
};

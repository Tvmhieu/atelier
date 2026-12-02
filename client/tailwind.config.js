/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#1C1917",
        "on-primary": "#ffffff",
        "primary-container": "#1c1b1b",
        "on-primary-container": "#858383",
        "primary-fixed": "#e5e2e1",
        "primary-fixed-dim": "#c8c6c5",
        "on-primary-fixed": "#1c1b1b",
        "on-primary-fixed-variant": "#474646",
        "inverse-primary": "#c8c6c5",

        "secondary": "#725b38",
        "on-secondary": "#ffffff",
        "secondary-container": "#fedeb2",
        "on-secondary-container": "#78603e",
        "secondary-fixed": "#fedeb2",
        "secondary-fixed-dim": "#e0c298",
        "on-secondary-fixed": "#281800",
        "on-secondary-fixed-variant": "#584323",

        "tertiary": "#1C1917",
        "on-tertiary": "#ffffff",
        "tertiary-container": "#271900",
        "on-tertiary-container": "#9e7f4b",
        "tertiary-fixed": "#ffdeaa",
        "tertiary-fixed-dim": "#e5c187",
        "on-tertiary-fixed": "#271900",
        "on-tertiary-fixed-variant": "#5b4314",

        "surface": "#FAFAF9",
        "surface-dim": "#dcd9dd",
        "surface-bright": "#FAFAF9",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f6f2f7",
        "surface-container": "#f0edf1",
        "surface-container-high": "#eae7eb",
        "surface-container-highest": "#e4e1e6",
        "surface-variant": "#e4e1e6",
        "surface-tint": "#5f5e5e",

        "on-surface": "#1b1b1e",
        "on-surface-variant": "#444748",
        "inverse-surface": "#303033",
        "inverse-on-surface": "#f3f0f4",

        "outline": "#747878",
        "outline-variant": "#c4c7c7",

        "background": "#FAFAF9",
        "on-background": "#1b1b1e",

        "error": "#ba1a1a",
        "on-error": "#ffffff",
        "error-container": "#ffdad6",
        "on-error-container": "#93000a",

        "gold-accent": "#c5a880",
        "gold-dark": "#8a6d3b"
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px"
      },
      spacing: {
        "space-xs": "0.25rem",
        "space-sm": "0.5rem",
        "space-md": "1rem",
        "space-lg": "1.5rem",
        "space-xl": "2.5rem",
        "gutter": "1.5rem",
        "gutter-mobile": "0.75rem",
        "margin": "3rem",
        "margin-mobile": "1.25rem"
      },
      fontFamily: {
        "display-hero": ["'Plus Jakarta Sans'", "Montserrat", "sans-serif"],
        "display-hero-mobile": ["'Plus Jakarta Sans'", "Montserrat", "sans-serif"],
        "headline-lg": ["'Plus Jakarta Sans'", "Montserrat", "sans-serif"],
        "headline-lg-mobile": ["'Plus Jakarta Sans'", "Montserrat", "sans-serif"],
        "headline-md": ["'Plus Jakarta Sans'", "Montserrat", "sans-serif"],
        "headline-sm": ["Plus Jakarta Sans", "Montserrat", "sans-serif"],
        "body-lg": ["Plus Jakarta Sans", "Montserrat", "sans-serif"],
        "body-md": ["Plus Jakarta Sans", "Montserrat", "sans-serif"],
        "body-sm": ["Plus Jakarta Sans", "Montserrat", "sans-serif"],
        "label-caps": ["Plus Jakarta Sans", "Montserrat", "sans-serif"],
        "label-numeric": ["Plus Jakarta Sans", "Montserrat", "sans-serif"]
      },
      fontSize: {
        "display-hero": ["64px", { lineHeight: "72px", letterSpacing: "-0.02em", fontWeight: "400" }],
        "display-hero-mobile": ["36px", { lineHeight: "44px", letterSpacing: "-0.01em", fontWeight: "400" }],
        "headline-lg": ["40px", { lineHeight: "48px", letterSpacing: "-0.015em", fontWeight: "500" }],
        "headline-lg-mobile": ["28px", { lineHeight: "36px", letterSpacing: "0em", fontWeight: "500" }],
        "headline-md": ["26px", { lineHeight: "34px", letterSpacing: "0em", fontWeight: "500" }],
        "headline-sm": ["18px", { lineHeight: "24px", letterSpacing: "0.01em", fontWeight: "600" }],
        "body-lg": ["16px", { lineHeight: "26px", letterSpacing: "0.005em", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "22px", letterSpacing: "0.01em", fontWeight: "400" }],
        "body-sm": ["12px", { lineHeight: "18px", letterSpacing: "0.015em", fontWeight: "400" }],
        "label-caps": ["11px", { lineHeight: "14px", letterSpacing: "0.12em", fontWeight: "600" }],
        "label-numeric": ["14px", { lineHeight: "20px", letterSpacing: "0.02em", fontWeight: "500" }]
      }
    }
  },
  plugins: []
};

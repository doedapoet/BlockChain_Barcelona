/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Stadium Editorial palette - distinctive, not generic AI
        ink: {
          DEFAULT: "#0B0F1A",      // deep navy ink
          deeper: "#06090F",
          lifted: "#141925",
        },
        blau: {
          DEFAULT: "#004D98",      // Barça blue (catalan: 'blau')
          light: "#1E6DD0",
          glow: "#3D8BEF",
        },
        grana: {
          DEFAULT: "#A50044",      // Barça garnet (catalan: 'grana')
          light: "#D11A5E",
          glow: "#EF3D88",
        },
        or: {
          DEFAULT: "#EDBB00",      // gold (catalan: 'or')
          light: "#F4D335",
          deep: "#B8900A",
        },
        sand: "#F4EBD0",            // warm cream highlight
        chalk: "#E6E2D5",            // jersey number white
      },
      fontFamily: {
        // Distinctive typography pairing - editorial sports magazine
        display: ["'Archivo Black'", "sans-serif"],           // huge headlines
        serif: ["'Fraunces'", "serif"],                        // editorial accent
        sans: ["'Manrope'", "sans-serif"],                     // body
        mono: ["'JetBrains Mono'", "monospace"],               // addresses
      },
      letterSpacing: {
        "extra-tight": "-0.04em",
        "extra-wide": "0.2em",
      },
      animation: {
        "fade-up": "fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fadeIn 0.6s ease-out forwards",
        "slide-right": "slideRight 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "stadium-glow": "stadiumGlow 4s ease-in-out infinite",
        "ticker": "ticker 30s linear infinite",
        "shimmer": "shimmer 2.5s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideRight: {
          "0%": { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        stadiumGlow: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.7" },
        },
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "grain": "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.15 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        "stripes-jersey": "repeating-linear-gradient(90deg, transparent, transparent 38px, rgba(165,0,68,0.08) 38px, rgba(165,0,68,0.08) 76px, transparent 76px, transparent 114px, rgba(0,77,152,0.08) 114px, rgba(0,77,152,0.08) 152px)",
      },
    },
  },
  plugins: [],
};

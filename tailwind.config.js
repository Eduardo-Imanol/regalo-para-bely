/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        champagne: "#F9EEDD",
        "champagne-medio": "#F3D9B8",
        peach: "#EFB98A",
        "peach-claro": "#E8C4A8",
        lavender: "#CBB3D1",
        "lavender-oscuro": "#A98FB8",
        "rose-gold": "#D9A08C",
        "rose-gold-oscuro": "#B76E79",
        dorado: "#C9A227",
        "dorado-claro": "#E8C87A",
        texto: "#8A6D3B",
        "texto-carta": "#5C4033",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        display: ['"Playfair Display"', '"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        halo: "0 0 60px rgba(201, 162, 39, 0.28)",
        glass: "0 18px 50px -22px rgba(92, 64, 51, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.55)",
      },
      keyframes: {
        twinkle: {
          "0%, 100%": { opacity: "0.15", transform: "scale(0.7)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -14px, 0)" },
        },
      },
      animation: {
        twinkle: "twinkle 4.5s ease-in-out infinite",
        drift: "drift 9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

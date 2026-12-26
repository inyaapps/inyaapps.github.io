/**
 * inya apps — Tailwind CSS build config (maintenance only).
 * GitHub Pages serves the pre-built css/tailwind.css; no build runs at deploy.
 *
 * Rebuild after changing HTML classes (Tailwind standalone CLI v3.4.x):
 *   tailwindcss -c tailwind.config.js -i css/tailwind.src.css -o css/tailwind.css --minify
 *
 * Note: /kuberly/ keeps its own styling and is intentionally excluded.
 */
module.exports = {
  content: [
    './*.html',
    './about/**/*.html',
    './services/**/*.html',
    './contact/**/*.html',
    './blog/**/*.html',
    './js/main.js'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      colors: {
        brand: {
          navy: '#06172B',
          hover: '#132E4F',
          slate: '#535970',
          blue: '#1A73E8',
          tint: '#F1F5F9',
          surface: '#F8F9FA'
        }
      }
    }
  },
  plugins: []
};

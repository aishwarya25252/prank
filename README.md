# Cardiac Assess

Demonstration healthcare site (prank captcha demo). A mobile-friendly static site built with plain HTML/CSS and bundled with Vite.

## Scripts

- `npm install` — install dependencies (Vite)
- `npm run dev` — start dev server at http://localhost:5173
- `npm run build` — production build into `dist/`
- `npm run preview` — preview the production build locally

## Notes

- The reCAPTCHA widget on `/signup.html` is a fake/prank challenge: it is intentionally unsolvable and makes no network requests.
- Images are served from `public/images/` (referenced as absolute `/images/...` paths).
- `node_modules/`, `dist/`, `*.log`, and `.DS_Store` are gitignored.

# Santhoshkumar AN — AI Engineer portfolio

Vite + React + TypeScript, GSAP, Framer Motion, Three.js (React Three Fiber), Lenis.

## Run
```bash
npm install
npm run dev        # local dev server
npm run build      # outputs one self-contained dist/index.html
```

## Edit your content
- `src/content.ts` — name, links, intro lines, bio, skills, projects, experience, education.
  - Add real results to a project's `metrics` array (hidden while empty).
  - Add `github` / `demo` URLs per project (buttons are hidden while `null`).
- `src/assets/profile.jpg` — hero photo.
- `src/assets/Santhoshkumar_AN_Resume.pdf` — the Download CV file (replace with the same filename to update).
- `src/styles.css` — colours live in the tokens at the top (`--blue` / `--violet` are the gold / amber accents).

## Deploy
`dist/index.html` is a single file: upload it to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages).

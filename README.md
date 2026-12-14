# Gautam Keshri — Portfolio

A fully static portfolio site (Vite + React + TypeScript). There is no
backend or database: all content is bundled into the build, so the page
loads instantly and can be hosted free on Vercel, Netlify or GitHub Pages.

## Structure

```
portfolio/
├── frontend/
│   ├── public/   Gautam_Keshri_Resume.pdf, gautam-keshri.jpg
│   ├── src/      App.tsx, content.json, content.ts, types.ts, styles.css, main.tsx
│   ├── vite.config.ts, package.json, Dockerfile, nginx.conf
├── docker-compose.yml
└── README.md
```

## Run locally

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Editing content

Everything shown on the site — profile, summary, projects, metrics,
skills, experience — lives in **`frontend/src/content.json`**. Edit it,
then commit and push; the host rebuilds the site.

- **Resume:** replace `frontend/public/Gautam_Keshri_Resume.pdf` (keep the name).
- **Photo:** replace `frontend/public/gautam-keshri.jpg` (keep the name).

## Build

```bash
cd frontend
npm run build      # output in frontend/dist
```

## Deploy

- **Vercel / Netlify:** root directory `frontend`, build command
  `npm run build`, output directory `dist`. No environment variables needed.
- **Docker:** `docker compose up --build` → http://localhost:5173

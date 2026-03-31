# Fit Track App

This project uses React with Vite and Tailwind CSS v4.

## Local setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Tailwind CSS note

This repo is configured for Tailwind CSS v4 using `@tailwindcss/vite`.

That means the older Tailwind v3 command below should not be used in this project:

```bash
npx tailwindcss init -p
```

Instead, Tailwind is enabled by:

- adding `@tailwindcss/vite` in `vite.config.js`
- importing `"tailwindcss"` in `src/index.css`

If an assignment requires `tailwind.config.js` and `postcss.config.js`, that assignment is assuming Tailwind CSS v3 rather than v4.

## GitHub deployment flow

Initialize git and push the app to GitHub:

```bash
git init
git add .
git commit -m "initial fitness app commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/fit-track-april.git
git push -u origin main
```

## Netlify deployment flow

When creating a Netlify site from the GitHub repository, use:

- Build command: `npm run build`
- Publish directory: `dist`

Netlify will rebuild automatically when new commits are pushed to GitHub.

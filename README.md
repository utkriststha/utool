# U.Tool

A React application using the latest Vite React JavaScript template configuration,
with the existing application source preserved in `src/`.

## Getting started

Use Node.js 26 LTS (verified with 26.15.1). The minimum supported versions are
Node 22.18 within Node 22, or Node 24 and newer. With nvm, run `nvm use default`
to activate your installed default version.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).
React Fast Refresh updates components during development.
`npm start` is also available as an alias for `npm run dev`.

## Scripts

- `npm run dev`: start the Vite development server.
- `npm run build`: create the production bundle in `dist/`.
- `npm run lint`: run ESLint with recommended JavaScript, React Hooks, and Fast Refresh rules.
- `npm run preview`: serve the production bundle locally after building.
- `npm run deploy`: build and publish `dist/` to GitHub Pages using `gh-pages`.

Production and preview use `/utool/` for GitHub Pages. Change `base` in
`vite.config.js` if the deployment location changes. Development uses `/`.

## Project configuration

The project uses ES modules, React 19, Vite 8, the official React plugin, and
ESLint 10. The libraries imported by the existing application are also installed.
The HTML entry point references `src/index.jsx`; existing source files have
been retained instead of replacing them with the template's demo application.

Static assets belong in `public/`. Client environment variables must use the
`VITE_` prefix and are accessed through `import.meta.env`.

There are no automated tests or configured test runner. Linting reports issues
in the existing application source; it does not change files automatically.

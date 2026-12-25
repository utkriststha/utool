# U.Tool

Five small tools for everyday tasks: a calculator, adult BMI calculator, counter,
joke generator, and currency converter. Built with React and Vite, with a
responsive interface and keyboard-accessible controls.

## Development

Use Node.js 22.18+ within Node 22, or Node 24 and newer.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

```sh
npm run lint     # JavaScript and React checks
npm test         # Regression tests using Node's built-in test runner
npm run build    # Production bundle in dist/
npm run preview  # Serve the production bundle locally
```

`npm start` is an alias for the development server. Production and preview use
`/` for the custom domain `utool.utkriststha.me`; `public/CNAME` preserves that
domain when publishing. Adjust `base` in `vite.config.js` for other hosts.
`npm run deploy` builds and publishes `dist/` using `gh-pages`.

For automatic deployment, set **Settings → Pages → Build and deployment → Source**
to **GitHub Actions**, keeping the custom domain `utool.utkriststha.me`.
The workflow in `.github/workflows/deploy.yml` builds and deploys `dist/` on pushes
to `main`, or through **Actions → Deploy to GitHub Pages → Run workflow**.
The automatic workflow replaces branch-based publishing; `npm run deploy` is only
for repositories configured to publish from the `gh-pages` branch.

## Project structure

- `src/App.jsx`: tool registry, active tool, and page layout. Tools remain mounted
  when switching so entered values and results are preserved for the session.
- `src/App.css`: shared colors, typography, layout, forms, and focus styles.
- `src/Components/`: tool interfaces and tool-specific styles.
- `src/lib/calculator.js`: pure calculator state transitions and arithmetic.
- `src/lib/tools.js`: BMI, counter, and currency input validation and calculation.
- `src/lib/api.js`: HTTP timeout handling and response validation.
- `tests/tools.test.js`: calculation and API regression coverage.

## Tool behavior

- **Calculator:** supports mouse and keyboard input when focused, evaluates
  operations in entry order, and uses 12 significant digits to limit floating-point
  display artifacts. It is not intended for high-precision financial calculations.
- **BMI:** calculates directly from metric or imperial inputs. Switching units
  clears measurements; editing them clears the previous result. Adult category
  boundaries are 18.5, 25, and 30.
- **Counter:** supports positive whole-number custom steps, negative totals, and
  safe-integer range validation.
- **Currency:** fetches daily rates only when Convert is pressed, shows the rate
  date, and clears stale results when inputs change. Same-currency conversions
  work offline. Unsupported currencies and network failures show an error.
- **Jokes:** fetches dad and programming jokes on demand, with separate loading
  and retry states. Programming jokes request the provider's safe mode.

## External services

Currency conversion uses the public [ExchangeRate-API endpoint](https://www.exchangerate-api.com/docs/free).
Jokes use [icanhazdadjoke](https://icanhazdadjoke.com/api) and
[JokeAPI](https://jokeapi.dev/). These browser requests require internet access and
provider CORS support. No API credentials are required. Requests time out after
12 seconds; replacement requests and unmounted components cancel prior requests.

The older implementation contained a RapidAPI credential. It has been removed
from the source; the owner should revoke it with the provider because prior Git
history and previously published bundles may still contain it. Never place secret
keys in client code or `VITE_` variables; use a server for authenticated services.

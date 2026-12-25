# U.Tool

A growing toolbox organised into Calculators & Converters and Productivity & Everyday Tools.
Built with React and Vite, with a responsive interface and keyboard-accessible
controls. The standard and percentage calculators appear side by side on desktop.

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

- `src/lib/toolRegistry.js`: imports the menu sections and defines their order.
- `src/Components/Calculators/`: calculators and converters, with one JSX file
  per menu tool. `tools.js` defines this section's menu labels, icons, and order;
  `shared/` contains reusable forms, input helpers, and embedded calculator/BMI
  components; `data/` holds currency metadata.
- `src/Components/Productivity/`: productivity and everyday tools, with one JSX
  file per menu tool. `tools.js` defines the section menu; `hooks/` contains shared
  elapsed-time and browser-storage hooks; `shared/Timer.jsx` powers the Pomodoro
  and countdown tools. Styles live beside the tools that use them.
- `src/Components/Navbar/`: shared navigation and its styles.
- `src/App.jsx`: active tool and page layout. Tools mount on first visit and remain
  mounted when switching, preserving entered values and results for the session.
- `src/App.css`: shared colors, typography, layout, forms, and focus styles.
- `src/lib/calculator.js`: pure calculator state transitions and arithmetic.
- `src/lib/tools.js`: BMI, counter, and currency input validation and calculation.
- `src/lib/converters.js`: unit, percentage, date, finance, nutrition, resolution,
  numeral, number base, and daylight-saving-aware time zone calculations.
- `src/lib/api.js`: HTTP timeout handling and response validation.
- `src/lib/productivity.js`: duration formatting, random selection, breathing
  phases, and typing statistics.
- `tests/`: calculation, conversion, date/time boundary, and API regression coverage.

To edit a tool, open its named JSX file in the matching menu section. To add a
tool, create its JSX file and register it in that section's `tools.js` with a
unique `id`, `name`, `icon`, and `component`. Navigation, headings, and counts
update automatically. Keep reusable UI in the section's `shared/` folder and
pure calculation logic in `src/lib/`.

## Tool behavior

- **Units:** length, weight, temperature, volume, speed, area, and data storage.
  Decimal (KB) and binary (KiB) storage units are distinct; volume units specify
  US or imperial conventions.
- **Percentages:** percent of a number, percentage change, discounts, and tips
  with bill splitting. Percentage change uses the absolute original value as its
  denominator; an original value of zero is undefined.
- **Dates:** signed days between dates, completed age in years, and signed day
  offsets. Calendar arithmetic uses UTC to avoid daylight-saving drift.
- **Time zones:** converts a local date/time between IANA zones and provides
  live, customisable world clocks. Missing daylight-saving times show an error;
  repeated times allow choosing the earlier or later occurrence.
- **Loans:** fixed-rate monthly amortisation, including zero-interest loans;
  excludes taxes, fees, and insurance.
- **Investments:** compound interest with end-of-period contributions and ROI
  on total contributions. Returns are estimates and exclude taxes and fees.
- **Calories/macros:** adult Mifflin–St Jeor estimates with activity and goal
  adjustments; 30/40/30 percent protein/carbohydrate/fat allocation.
- **Resolution:** reduced aspect ratios, megapixels, and proportional resizing.
- **Roman numerals:** bidirectional conversion of standard numerals (1–3999).
- **Number bases:** signed integer conversion between binary, octal, decimal,
  and hexadecimal using BigInt to retain exact precision.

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

## Productivity & Everyday Tools

- **Pomodoro:** focus, short-break, and long-break presets with custom durations.
- **Stopwatch/countdown:** pause, resume, reset, and stopwatch laps. Timers continue
  across tool navigation while the page remains open; completion is shown on screen.
- **Random tools:** inclusive integer ranges, six-sided dice, coin flips, and an
  animated wheel picker. Each nonempty list line has an equal chance.
- **Scratchpad/checklist:** automatically saves edits in browser local storage.
  Data stays in this browser; clearing site data removes it. Storage failures are shown.
- **Breathing:** guided box breathing and 4–7–8 cycles with pause and reset.
- **Typing:** a 60-second passage test with correct-character WPM and accuracy.
- **Media:** screen recording with download, microphone level meter, and webcam
  preview. Requires HTTPS or localhost, browser support, and user permission.
  Screen audio depends on the browser and selected sharing source. Capture stops
  when switching tools; recordings stay in memory until downloaded or the page closes.
  No media is uploaded.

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

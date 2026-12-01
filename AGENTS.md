# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a small Node.js/Express POS, inventory, Khata-credit, and GST-invoicing application. `server.js` configures Express, serves `public/`, mounts the API routes, and exposes the printable invoice page. Keep endpoint handlers in `routes/` (`orders.js`, `products.js`, `customers.js`, `reports.js`) and business/persistence logic in `lib/`. Shared settings, GST slabs, and coupon definitions live in `config.js`. The JSON datastore is `data/db.json`; treat it as business data, not a scratch file. Browser HTML, CSS, and JavaScript are in `public/`. Architecture documentation is in `docs/`.

## Build, Test, and Development Commands

- `npm install` installs the declared Express dependencies.
- `npm start` runs `node server.js` and serves the app on `http://localhost:3000` unless `PORT` is set.
- `npm test` currently exits with an error because no test suite is configured. Do not present it as a passing check.

There is no build step, formatter, linter, or test framework configured. Avoid adding tooling unless the task explicitly requires it.

## Coding Style & Naming Conventions

Follow the existing CommonJS style: `var` declarations, `require(...)`, `module.exports`, semicolons, and two-space indentation. Use lowercase filenames and concise module names, such as `lib/pricing.js` and `routes/orders.js`. Keep route handlers thin: validate request data and delegate calculations, inventory changes, persistence, and ledger updates to `lib/` functions. Preserve the existing callback/function-expression style in touched files instead of mixing in async/await.

## Testing Guidelines

No automated tests exist. For changes, add focused tests only if a test harness is introduced as part of the work; otherwise document manual verification of the affected API/UI flow. Prioritize checkout totals, coupon eligibility/caps, HSN GST rates, stock changes, cancellation, Khata limits, and invoice-versus-ledger reconciliation. Never hand-edit `data/db.json` during routine verification without making that data change explicit.

## Commit & Pull Request Guidelines

Use short, imperative, scope-focused commit subjects consistent with history: `support hsn gst slabs and coupon maxDiscount caps` or `invoice page for accountant`. Keep commits limited to one coherent change. PRs should explain behavior changes, list manual checks, call out `data/db.json` changes, and include screenshots for UI or printable-invoice changes. Flag any GST, coupon, stock, or Khata-impacting change for careful review.

## Security & Configuration

Do not expose or reuse the hard-coded admin export key in `config.js`. Avoid logging customer PII, and treat `data/db.json` as sensitive because it contains customer, order, and settlement records.

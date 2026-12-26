# CartwiseCommerce

## Static portfolio preview

The ready-to-serve preview lives in `docs/`. It assumes the exact case-sensitive URL prefix `/CartwiseCommerce/`. For a repository named CartwiseCommerce serving Pages from the branch's /docs folder, the complete upload set is

- `docs/index.html`
- `docs/assets/index-CBWxwfwv.css`
- `docs/assets/index-zgB7GETo.js`

Keep the directory structure. The public URL ends in `/CartwiseCommerce/`, without `docs`. Opening index.html from disk or serving at the domain root will not resolve these asset paths. No server code, environment files, dependencies or other repository files are required for the site. Public repository contents outside docs would also be visible as source. Nothing has been deployed.

The preview starts with nine fictional products and no orders. Each tab holds its own cart and simulated orders in memory. Reload clears both. “Refresh orders” only rereads the current tab's list. Prices and statuses are client-controlled demonstrations. There are no accounts, payment or personal information fields, backend requests, database, analytics or app persistence. Use fictional search terms only. The static host still receives ordinary page and asset requests and may log them. Browsers may cache public assets.

### Files to keep in the public repository

Keep the three generated files above in `docs/`. Keep these sources alongside that directory so contributors can rebuild the preview and run the local demo.

| Purpose | Files |
| --- | --- |
| Project documentation and configuration | `README.md`, `.gitignore`, `package.json` |
| Static build, in-memory store and optional browser test | `preview/build.mjs`, `preview/store.js`, `preview/check.cjs` |
| Shared UI and fictional catalogue | `web/index.html`, `web/main.jsx`, `web/Art.jsx`, `web/style.css`, `db/products.json` |
| Local API, database and tests | `api/domain.js`, `api/server.js`, `db/store.js`, `db/seed.js`, `test/store.test.js` |

Only `docs/` is served by Pages. Keep environment files, credentials, local dependency folders, database exports, logs and temporary builds out of the repository. Playwright and Chrome are optional prerequisites for the browser check and are supplied separately.

### Reproducing the preview

From the repository root with the declared dependencies already available, run `node preview/build.mjs`. An optional first argument points to an existing compatible node_modules folder. The Vite build swaps the shop's HTTP function for `preview/store.js` in memory, bundles the fictional catalogue and inserts a static label and restrictive content security policy. The original local app below remains independent. Review the adapter if web/main.jsx changes. The build preserves existing files, so check for obsolete hashed assets and update this upload list before sharing a rebuilt version.

Run `node preview/check.cjs` with an existing resolvable Playwright package and Chrome. The check starts a temporary loopback server at the project prefix and exercises the actual docs files. Chrome passed at 1280, 375 and 320 pixels wide with only the three expected requests per load, no console errors, no horizontal overflow on checked screens and empty app storage. It verified filtering, keyboard add, quantity changes, totals, checkout, packing, completion, cancellation and reset on reload. This is a local simulation of the hosting path. Live Pages, other browsers and physical phones were not tested.

## Local full-stack demo

A local portfolio store for exploring a small catalogue and managing simulated orders. All nine products, their illustrations and the two sample orders are fictional. No checkout fields, payment processor, customer details, tracking or real shipments. Use synthetic examples only.

## Run locally

Use Node.js 22 or 24 and npm. From this folder, when dependency installation is permitted, run

```sh
npm install
npm test
npm run build
npm start
```

Open http://127.0.0.1:3000. Express serves both the built frontend and the JSON API on loopback. Set PORT to change the port. Rebuild after frontend edits. There is no lockfile because no install was performed during authoring. Dependency resolution can vary within the declared ranges.

The default memory store needs no database. It resets on server restart. Cart contents live in React state and reset on page reload. Search by name, category or description, combine with a category and sort by price. Add items, edit quantities or remove lines in Cart, review the total and place a demo order. Orders shows the newest first. Mark a placed order packed, then complete it. You can also cancel a placed or packed order. Completed and cancelled orders are final. Changes apply immediately to the shared demo store.

## Persistent MySQL mode

Use a dedicated, empty local MySQL 8.0.16+ demo database and an existing account. Supply DB_NAME, DB_USER and, if required, DB_PASSWORD through the process environment. DB_HOST defaults to 127.0.0.1. Keep secrets out of source files. No dotenv loader is configured. Build the frontend as above, stop the memory server, then in PowerShell run

```powershell
npm run seed
$env:STORE = 'mysql'
npm start
```

The seed command always targets MySQL, independent of STORE. It needs CREATE, SELECT, INSERT and UPDATE permissions. It creates missing tables, leaves existing product IDs untouched and adds sample orders only if the orders table is empty. Run once at a time. Runtime uses SELECT, INSERT and UPDATE. To return to memory mode set STORE to memory and restart.

For a persistence check, place a demo order, note its number and total, restart in MySQL mode and verify both in Orders. Change its status and refresh. Automated tests use only memory.

## Structure and contracts

- web/ contains the React entry point, reusable quantity and line components, inline SVG artwork and mobile-first CSS. Vite builds to dist/. The browser never connects to MySQL.
- api/server.js handles Express routing and errors. api/domain.js validates the exact request shape, quantities and status transitions. Prices are integer USD cents. POST rereads the catalogue and stores item names, quantities, unit prices and total as a snapshot. Shipping, discounts and taxes are outside this simulation.
- db/store.js implements the memory and MySQL stores. MySQL uses parameterized queries, one JSON snapshot per order and a conditional update to reject stale status changes. db/seed.js defines the tables. db/products.json is the shared seed catalogue.
- test/store.test.js uses Node's test runner and an ephemeral loopback server for HTTP checks, including malformed orders, price tampering and conflicting updates.

| Endpoint | Contract |
| --- | --- |
| GET /api/products | Full catalogue for client-side search and filtering |
| GET /api/orders | All simulated orders |
| POST /api/orders | `{"items":[{"id":1,"quantity":2}]}` with 1–20 distinct known IDs and integer quantities 1–10 |
| PATCH /api/orders/3 | `{"from":"Placed","to":"Packed"}` returns 204 on success or 409 for missing or stale orders |

## Limits and verification

Local demonstration only. Anyone with access can see and change orders. There is no authentication, authorization, inventory reservation, idempotency protection, pagination, production monitoring or deployment hardening. A lost response can leave a saved order, so check Orders before retrying. Keep the catalogue fixed during a session. The order receipt reflects current server prices. Do not expose this app publicly or use it for actual commerce.

Authoring checks used Node 24.16.0, Express 5.1.0 and a temporary Vite 6.4.6 build resolving React and React DOM 19.3.1 and lucide-react 0.468.0 from existing local dependencies. These match the manifest ranges. Headless Chrome checked catalogue widths, filtering, keyboard activation, quantity changes, simulated checkout and order completion against memory. A clean install, live MySQL seed and persistence, other browsers and a formal accessibility audit were not verified.

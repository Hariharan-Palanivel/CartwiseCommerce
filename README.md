# CartwiseCommerce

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

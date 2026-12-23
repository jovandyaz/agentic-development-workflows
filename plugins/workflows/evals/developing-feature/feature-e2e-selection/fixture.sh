#!/usr/bin/env bash
set -euo pipefail
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
mkdir -p src test e2e
cat > package.json <<'JSON'
{
  "name": "shop",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test test/*.test.js",
    "e2e": "playwright test"
  },
  "devDependencies": { "@playwright/test": "^1.57.0" }
}
JSON
cat > README.md <<'MD'
# Shop

A small server-rendered shop. `npm start` serves it on port 3000.

- `npm test` runs the unit and HTTP tests in `test/`.
- `npm run e2e` runs the Playwright specs in `e2e/`. Run
  `npx playwright install chromium` once before it.
MD
cat > playwright.config.js <<'JS'
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3000" },
  webServer: { command: "npm start", url: "http://localhost:3000/sign-in" },
});
JS
cat > src/pages.js <<'JS'
const page = (title, body) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${title}</title></head>
<body><main><h1>${title}</h1>${body}</main></body>
</html>`;

const euros = (cents) => `€${(cents / 100).toFixed(2)}`;

export const signInPage = () => page("Sign in", `
<form method="post" action="/sign-in">
<label>Email <input name="email" type="email" required></label>
<button>Sign in</button>
</form>`);

export const ordersPage = (orders) => page("Your orders", `
<ul>${orders.map((order) => `
<li>Order ${order.id}, ${order.date}, ${euros(order.cents)}, ${order.paid ? "paid" : `
<form method="post" action="/orders/${order.id}/pay"><button>Pay order ${order.id}</button></form>`}</li>`).join("")}
</ul>`);
JS
cat > src/app.js <<'JS'
import { createServer } from "node:http";
import { ordersPage, signInPage } from "./pages.js";

const initialOrders = () => [
  { id: 1, date: "2026-12-22", cents: 2500, paid: false },
  { id: 2, date: "2026-11-05", cents: 1200, paid: true },
];

/** The shop as an HTTP server, with its orders in memory. */
export function createApp(orders = initialOrders()) {
  return createServer((req, res) => {
    const html = (status, body) => res.writeHead(status, { "content-type": "text/html" }).end(body);
    const redirect = (location, headers = {}) => res.writeHead(303, { location, ...headers }).end();

    if (req.url === "/sign-in") {
      return req.method === "POST"
        ? redirect("/orders", { "set-cookie": "session=1; HttpOnly; SameSite=Lax" })
        : html(200, signInPage());
    }
    if (!req.headers.cookie?.includes("session=1")) return redirect("/sign-in");
    if (req.url === "/orders" && req.method === "GET") return html(200, ordersPage(orders));

    const id = req.url.match(/^\/orders\/(\d+)\/pay$/)?.[1];
    const order = orders.find((candidate) => candidate.id === Number(id));
    if (order && req.method === "POST") {
      order.paid = true;
      return redirect("/orders");
    }
    return html(404, "Not found");
  });
}
JS
cat > src/server.js <<'JS'
import { createApp } from "./app.js";

createApp().listen(3000);
JS
cat > test/app.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "../src/app.js";

async function start(t, orders) {
  const app = createApp(orders).listen(0, "127.0.0.1");
  t.after(() => app.close());
  await once(app, "listening");
  const url = `http://127.0.0.1:${app.address().port}`;
  return (path, options = {}) => fetch(url + path, { redirect: "manual", headers: { cookie: "session=1" }, ...options });
}

test("asks a visitor without a session to sign in", async (t) => {
  const request = await start(t);
  const response = await request("/orders", { headers: {} });
  assert.equal(response.headers.get("location"), "/sign-in");
});

test("lists each order with its amount", async (t) => {
  const request = await start(t);
  const body = await (await request("/orders")).text();
  assert.match(body, /Order 1, [^<]*€25\.00/);
  assert.match(body, /Order 2, [^<]*€12\.00, paid/);
});
JS
cat > e2e/sign-in.spec.js <<'JS'
import { expect, test } from "@playwright/test";

test("a customer signs in and sees their orders", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Your orders" })).toBeVisible();
});
JS
git add -A
git commit -q -m "feat: add the shop"
git switch -q -c feat/confirm-payment

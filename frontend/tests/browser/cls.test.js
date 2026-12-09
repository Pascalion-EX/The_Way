import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { build, preview } from "vite";
import { id, mockPageApi } from "./clsFixtures.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const appSource = await readFile(new URL("../../src/App.jsx", import.meta.url), "utf8");
const routes = [...appSource.matchAll(/\bpath="(\/[^"]*)"/g)].map(([, path]) => path.replace(":id", id));
const expectedContent = {
  "/lessons": "CLS Lesson", [`/lessons/${id}`]: "CLS Lesson",
  "/activities": "CLS Activity", [`/activities/${id}`]: "CLS Activity",
  "/games": "CLS Game", [`/games/${id}`]: "CLS Game",
  "/chants": "CLS Chant", [`/chants/${id}`]: "CLS Chant",
  "/prayer": "CLS Prayer", [`/prayer/${id}`]: "CLS Prayer",
  "/camps": "CLS Trip", [`/camps/${id}`]: "CLS Trip",
  "/curriculum": "CLS Curriculum", "/activities/year-1-3": "CLS Schedule",
};

let browser;
let server;
let temporary;
let origin;

before(async () => {
  temporary = await mkdtemp(join(tmpdir(), "the-way-cls-"));
  const outDir = process.env.CLS_DIST_DIR || join(temporary, "dist");
  process.env.VITE_BACKEND_URL = "";
  if (!process.env.CLS_DIST_DIR) await build({ root, build: { outDir }, logLevel: "error" });
  server = await preview({ root, build: { outDir }, preview: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
  origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()));
  if (temporary) await rm(temporary, { recursive: true, force: true });
});

function installLayoutShiftObserver() {
  if (!PerformanceObserver.supportedEntryTypes.includes("layout-shift")) return;
  window.layoutShifts = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput || !entry.value) continue;
      window.layoutShifts.push({ value: entry.value, time: entry.startTime, sources: entry.sources.map(({ node, previousRect, currentRect }) => ({
        target: node && `${node.nodeName} ${(node.textContent || "").trim().replace(/\s+/g, " ").slice(0, 55)}`,
        from: [previousRect.x, previousRect.y], to: [currentRect.x, currentRect.y],
      })) });
    }
  }).observe({ type: "layout-shift", buffered: true });
}

const scenarios = routes.map((path) => ({ path, session: ["/login", "/privacy-policy", "/terms-of-service", "/reset-password"].includes(path)
  ? "guest" : path === "/email-verify" ? "unverified" : "admin", expected: expectedContent[path] }));
scenarios.push(
  { path: `/games/${id}`, label: "signed-out redirect", session: "guest", expected: "Welcome back", destination: "/login" },
  { path: "/login", label: "active session redirect", session: "admin", destination: "/" },
  { path: "/missing-page", label: "unknown route redirect", session: "guest", expected: "Welcome back", destination: "/login" },
  { path: "/games", label: "empty results", session: "admin", empty: true, expected: "No games found." },
  { path: "/activities", label: "short page", session: "admin", resultCount: 1, expected: "CLS Activity" },
  { path: "/login", label: "incorrect credentials", session: "guest", expected: "Welcome back", async interact(page) {
    await page.getByLabel("Email", { exact: true }).fill("cls@example.test");
    await page.getByLabel("Password", { exact: true }).fill("incorrect-password");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByText("Invalid email or password.").waitFor();
  } },
  ...["/lessons", "/games", "/activities", "/camps", "/chants", "/prayer"].map((path) => ({
    path, label: "pagination", session: "admin", expected: expectedContent[path], async interact(page) {
      await page.getByRole("button", { name: "Next", exact: true }).click();
      await page.getByText("Showing 7–12 of 12").waitFor();
    },
  })),
);

for (const [device, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } })) {
  test(`${device} route loads`, { concurrency: 4 }, async (t) => {
    await Promise.all(scenarios.map((scenario) => t.test(`${scenario.path}${scenario.label ? ` (${scenario.label})` : ""}`, async () => {
      const context = await browser.newContext({ viewport });
      try {
        await context.addInitScript(installLayoutShiftObserver);
        await mockPageApi(context, scenario);
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto(origin + scenario.path, { waitUntil: "load" });
        if (scenario.expected) await page.getByText(scenario.expected, { exact: true }).first().waitFor();
        await page.locator("h1:visible, .app-shell nav:visible").first().waitFor();
        await page.waitForLoadState("networkidle");
        if (scenario.interact) {
          await scenario.interact(page);
          await page.waitForLoadState("networkidle");
        }
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.deepEqual(errors, [], "The route must render successfully");
        assert.equal(new URL(page.url()).pathname, scenario.destination ?? scenario.path);
        const shifts = await page.evaluate(() => window.layoutShifts);
        assert.ok(shifts, "The browser must support layout shift entries");
        assert.equal(shifts.length, 0, `Expected zero unexpected layout shifts. ${JSON.stringify(shifts)}`);
      } finally {
        await context.close();
      }
    })));
  });
}

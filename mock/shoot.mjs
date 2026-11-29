// Renders each scene of the harness at client size and saves screenshots.
// Usage: node mock/shoot.mjs [scene ...]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = "http://127.0.0.1:8787/";
const all = {
  champselect: "?scene=champselect",
  "champselect-unowned": "?scene=champselect&skin=222038",
  "champselect-video": "?scene=champselect&skin=222060",
  vault: "?scene=vault",
  ahri: "?scene=ahri",
  detail: "?scene=detail&skin=222051",
  "detail-video": "?scene=detail&skin=222060",
  wishlist: "?scene=wishlist&eur=8",
  sales: "?scene=sales",
  settings: "?scene=vault&settings=1",
  home: "?scene=home",
  film: "?scene=film",
  "film-death": "?scene=film&death=1",
  "film-ghost": "?scene=film&ghost=1",
  "film-deaths": "?scene=film&mode=deaths",
  postgame: "?scene=postgame",
  "cs-pick": "?scene=champselect&pick=1",
  tilt: "?scene=tilt",
  "settings-insights": "?scene=vault&settings=1&tilton=1",
};
const pick = process.argv.slice(2);
const scenes = pick.length ? pick : Object.keys(all);
mkdirSync("shots", { recursive: true });

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--autoplay-policy=no-user-gesture-required"] });
const width = Number(process.env.W || 1280), height = Number(process.env.H || 720);
for (const name of scenes) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && errors.push("404 " + r.url().replace(BASE, "/")));
  page.on("console", (m) => m.type() === "error" && errors.length && errors[errors.length - 1].startsWith("Failed to load") && errors.pop());
  await page.goto(BASE + all[name]);
  await page.waitForFunction(() => window.__ready, null, { timeout: 30000 }).catch(() => errors.push("not ready"));
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(1600);
  if (name === "champselect-unowned" || name === "champselect-video") {
    // the carousel title was static at load; nudge the observer like the client would
    await page.evaluate(() => { const el = document.querySelector(".skin-name-text"); el.textContent = el.textContent + ""; });
    await page.waitForTimeout(1200);
  }
  await page.screenshot({ path: `shots/${name}${width !== 1280 ? "-" + width : ""}.png` });
  console.log(name, errors.length ? "ERRORS: " + errors.join(" | ") : "ok");
  await page.close();
}
await browser.close();

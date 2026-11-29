// Renders README media from the preview client. Champ select images come from
// the real client (docs/media/champ-select.jpg, smart-pick.jpg) and are not
// rendered here. Run with the preview server up:
//   npm run preview & node mock/media.mjs
import { chromium } from "playwright-core";
import { mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";

const BASE = "http://127.0.0.1:8787/?toasts=0&";
const OUT = "docs/media";
mkdirSync(OUT, { recursive: true });

const shots = {
  vault: "scene=vault",
  "skin-detail": "scene=detail&skin=222051",
  wishlist: "scene=wishlist&eur=8",
  deals: "scene=sales",
  "film-room": "scene=film&death=1",
  "death-map": "scene=film&mode=deaths",
  "ghost-run": "scene=film&ghost=1",
  "tilt-guard": "scene=tilt",
};

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--autoplay-policy=no-user-gesture-required"] });

async function page(q) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  await p.goto(BASE + q);
  await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  await p.waitForLoadState("networkidle").catch(() => {});
  await p.waitForTimeout(1500);
  return p;
}

const only = process.argv[2];
for (const [name, q] of Object.entries(only === "clip" ? {} : shots)) {
  const p = await page(q);
  if (q.includes("skin=222038")) {
    await p.evaluate(() => { const el = document.querySelector(".skin-name-text"); el.textContent = el.textContent + ""; });
    await p.waitForTimeout(1500);
  }
  await p.screenshot({ path: `/tmp/${name}.png` });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", `/tmp/${name}.png`, "-q:v", "3", `${OUT}/${name}.jpg`]);
  console.log("shot", name);
  await p.close();
}

await browser.close();

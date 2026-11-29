// Renders the README media from the preview client: screenshots of every
// feature and an animated champ select clip. Run with the preview server up:
//   npm run preview & node mock/media.mjs
import { chromium } from "playwright-core";
import { mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";

const BASE = "http://127.0.0.1:8787/?toasts=0&";
const OUT = "docs/media";
mkdirSync(OUT, { recursive: true });

const shots = {
  "champ-select": "scene=champselect",
  "champ-select-deal": "scene=champselect&skin=222038",
  vault: "scene=vault",
  "skin-detail": "scene=detail&skin=222051",
  wishlist: "scene=wishlist&eur=8",
  deals: "scene=sales",
  "film-room": "scene=film&death=1",
  "death-map": "scene=film&mode=deaths",
  "ghost-run": "scene=film&ghost=1",
  "smart-pick": "scene=champselect&pick=1",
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

// Animated champ select: scroll through four Jinx skins like the carousel does.
const p = await page("scene=champselect&skin=222004");
const frames = "/tmp/lumen-frames";
rmSync(frames, { recursive: true, force: true });
mkdirSync(frames);
const order = [
  ["Star Guardian Jinx", 222004],
  ["Battle Cat Jinx", 222038],
  ["Arcane Fractured Jinx", 222060],
  ["Odyssey Jinx", 222013],
];
let n = 0;
const tiles = await p.evaluate(async () => {
  const all = await (await fetch("/lol-game-data/assets/v1/skins.json")).json();
  return Object.fromEntries(Object.values(all).map((s) => [s.id, s.tilePath]));
});
for (const [label, id] of order) {
  await p.evaluate(([t, tile]) => {
    document.querySelector(".skin-name-text").textContent = t;
    const center = document.querySelector(".skin-carousel-offset-2");
    center.classList.remove("disabled");
    center.querySelector("img").src = tile;
  }, [label, tiles[id]]);
  for (let i = 0; i < 22; i++) {
    await p.screenshot({ path: `${frames}/${String(n++).padStart(4, "0")}.png` });
    await p.waitForTimeout(70);
  }
}
await browser.close();
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "11", "-i", `${frames}/%04d.png`,
  "-vf", "scale=900:-1:flags=lanczos", "-c:v", "libwebp_anim", "-lossless", "0", "-quality", "65",
  "-compression_level", "6", "-loop", "0", `${OUT}/champ-select.webp`]);
console.log("clip done");

// Real mouse hit-testing on the Lumen button: docked in the social bar, after
// the client replaced it with a copy, and under client-like layers.
import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const ok = (c, m) => console.log(c ? "PASS" : "FAIL", m);
const center = (p) => p.$eval("#lu-launcher", (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
for (const q of ["", "&clone=1", "&overlay=1", "&overlay=max&clone=1"]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  // Lumen catches its own errors and logs them as warnings; those are failures too.
  p.on("console", (m) => /\[Lumen\].*(fail|error)|ReferenceError|TypeError/i.test(m.text()) && errs.push(m.text()));
  await p.goto(`http://127.0.0.1:8787/?scene=home&toasts=0${q}`);
  await p.waitForFunction(() => window.__ready);
  await p.waitForTimeout(400);
  const docked = await p.$eval("#lu-launcher", (e) => e.previousElementSibling && !!e.previousElementSibling.querySelector("lol-parties-comm-button") && e.parentElement.classList.contains("alpha-version-panel"));
  ok(docked, `[${q || "plain"}] button sits right after the microphone`);
  const layer = await p.$("#mock-client-layer");
  if (layer) await p.evaluate(() => { window.__layerClicks = 0; document.getElementById("mock-client-layer").addEventListener("click", () => window.__layerClicks++); });
  const c = await center(p);
  await p.mouse.click(c.x, c.y);
  await p.waitForTimeout(250);
  ok(!!(await p.$("#lu-vault")), `[${q || "plain"}] click opens the Vault`);
  if (layer) ok((await p.evaluate(() => window.__layerClicks)) === 0, `[${q}] click does not leak to the client layer`);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(100);
  ok(!(await p.$("#lu-vault")), `[${q || "plain"}] Escape closes`);
  await p.mouse.click(c.x, c.y);
  await p.waitForTimeout(250);
  ok(!!(await p.$("#lu-vault")), `[${q || "plain"}] second click opens again`);
  ok(errs.length === 0, `[${q || "plain"}] no page errors ${errs.join(" | ")}`);
  await p.close();
}
await b.close();

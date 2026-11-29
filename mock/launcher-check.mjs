// Real mouse hit-testing on the corner button with client-like layers on top.
import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const ok = (c, m) => console.log(c ? "PASS" : "FAIL", m);
for (const overlay of ["1", "max"]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(`http://127.0.0.1:8787/?scene=home&overlay=${overlay}&toasts=0`);
  await p.waitForFunction(() => window.__ready);
  await p.evaluate(() => { window.__layerClicks = 0; document.getElementById("mock-client-layer").addEventListener("click", () => window.__layerClicks++); });
  const c = await p.$eval("#lu-launcher", (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.click(c.x, c.y);
  await p.waitForTimeout(250);
  ok(!!(await p.$("#lu-vault")), `layer z=${overlay}: corner button opens the Vault`);
  ok((await p.evaluate(() => window.__layerClicks)) === 0, `layer z=${overlay}: the click does not leak to the client`);
  // With the Vault open, clicking the same spot is a click inside the Vault, not a toggle.
  if (overlay === "1") {
    await p.mouse.click(c.x, c.y);
    await p.waitForTimeout(150);
    ok(!!(await p.$("#lu-vault")), "a click inside the open Vault over the button's spot keeps it open");
  }
  await p.keyboard.press("Escape");
  await p.waitForTimeout(100);
  ok(!(await p.$("#lu-vault")), `layer z=${overlay}: Escape closes`);
  await p.mouse.click(640, 360);
  ok((await p.evaluate(() => window.__layerClicks)) === 1 && !(await p.$("#lu-vault")), `layer z=${overlay}: clicks elsewhere still reach the client`);
  if (overlay === "1") {
    await p.focus("#lu-launcher");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(150);
    ok(!!(await p.$("#lu-vault")), "keyboard Enter on the focused button opens the Vault");
    await p.keyboard.press("Escape");
  }
  ok(errs.length === 0, `layer z=${overlay}: no page errors ${errs.join(" | ")}`);
  await p.close();
}
await b.close();

import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  // Lumen catches its own errors and logs them as warnings; those are failures too.
  p.on("console", (m) => /\[Lumen\].*(fail|error)|ReferenceError|TypeError/i.test(m.text()) && errs.push(m.text()));
const ok = (c, m) => console.log(c ? "PASS" : "FAIL", m);
await p.goto("http://127.0.0.1:8787/?scene=vault"); await p.waitForFunction(() => window.__ready);
const wishCount = () => p.$eval(".lu-tabs .lu-tab:nth-child(2) .lu-tab-count", (e) => +e.textContent).catch(() => 0);
const before = await wishCount();
await p.hover(".lu-skin:nth-child(2)"); await p.click(".lu-skin:nth-child(2) .lu-heart");
ok((await wishCount()) === before + 1, "heart adds to wishlist");
ok(JSON.parse(await p.evaluate(() => localStorage.getItem("lumen.wishlist"))).includes(222001), "wishlist persisted");
await p.fill(".lu-search", "ahr"); ok((await p.$$eval(".lu-champ", (e) => e.length)) === 1, "search filters rail");
ok((await p.$eval(".lu-search", (e) => document.activeElement === e)), "search keeps focus while typing");
await p.keyboard.press("Enter"); ok((await p.textContent(".lu-title")) === "Ahri", "enter selects first champion");
await p.click(".lu-head .lu-seg-btn:nth-child(2)");
ok((await p.$$eval(".lu-skin", (els) => els.every((e) => e.classList.contains("is-owned")))) && (await p.$$(".lu-skin")).length > 0, "owned filter shows only owned skins");
await p.click(".lu-head .lu-seg-btn:nth-child(3)");
ok((await p.$$eval(".lu-skin", (els) => els.every((e) => !e.classList.contains("is-owned")))), "not-owned filter hides owned skins");
await p.click(".lu-head .lu-seg-btn:nth-child(1)");
await p.click(".lu-skin:nth-child(3)"); ok(!!(await p.$(".lu-detail")), "card opens detail");
await p.keyboard.press("Escape"); ok(!(await p.$(".lu-detail")) && !!(await p.$("#lu-vault")), "esc closes detail first");
await p.keyboard.press("Escape"); ok(!(await p.$("#lu-vault")), "esc closes vault");
await p.keyboard.press("Control+Shift+L"); ok(!!(await p.$("#lu-vault")), "ctrl+shift+L opens vault");
await p.click(".lu-tab:nth-child(2)"); ok((await p.$$(".lu-row")).length >= 6, "wishlist rows");
await p.click(".lu-row:nth-child(1) .lu-row-hit"); ok(!!(await p.$(".lu-detail")), "row opens detail");
await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
await p.click("#lu-launcher"); ok(!!(await p.$("#lu-vault")), "launcher opens vault");
await p.goto("http://127.0.0.1:8787/?scene=champselect&skin=222038"); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(800);
ok(await p.$eval(".uikit-background-switcher", (e) => getComputedStyle(e).opacity === "0"), "native background hidden");
await p.click(".lu-skincard .lu-vault-btn"); ok((await p.textContent(".lu-title").catch(()=>"")) === "Jinx" || !!(await p.$(".lu-detail")), "card Vault button opens champion");
await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
await p.evaluate(() => window.__mockSocket.emit("/lol-champ-select/v1/session", null, "Delete"));
ok(!(await p.$("#lu-stage")) && !(await p.$(".lu-card")), "stage removed when champ select ends");
ok(errs.length === 0, "no page errors " + errs.join(" | "));
await b.close();

// ---------- Insights ----------
{
  const b2 = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const ok2 = (c, m) => console.log(c ? "PASS" : "FAIL", m);
  const open = async (q) => {
    const p = await b2.newPage({ viewport: { width: 1280, height: 720 } });
    const errs = [];
    p.on("pageerror", (e) => errs.push(String(e)));
  // Lumen catches its own errors and logs them as warnings; those are failures too.
  p.on("console", (m) => /\[Lumen\].*(fail|error)|ReferenceError|TypeError/i.test(m.text()) && errs.push(m.text()));
    await p.goto("http://127.0.0.1:8787/" + q);
    await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
    await p.waitForTimeout(600);
    p.__errs = errs;
    return p;
  };
  const reqs = (p) => p.evaluate(() => window.__requests);

  let p = await open("?scene=champselect&toasts=0");
  await p.click(".lu-mu .lu-runes");
  await p.waitForTimeout(300);
  let r = (await reqs(p)).find((x) => x.path === "/lol-perks/v1/pages" && x.method === "POST");
  ok2(r && r.body.name === "Lumen: Jinx" && r.body.selectedPerkIds.length === 9 && r.body.current === true, "rune page created from best game");
  await p.click(".lu-mu-head");
  ok2(!(await p.$(".lu-mu-lines")), "matchup card collapses");
  await p.close();

  p = await open("?scene=champselect&runes=full");
  await p.$eval(".lu-mu .lu-runes", (b) => b.click());
  await p.waitForTimeout(300);
  r = (await reqs(p)).filter((x) => x.path.startsWith("/lol-perks"));
  ok2(r.length === 0, "full rune pages: nothing written (Review Focus 4)");
  ok2((await p.textContent("#mock-toasts")).includes("All rune pages are in use"), "full rune pages: user is told why");
  await p.close();

  // The card column never covers the enemy team or the bans, in both phases.
  const clear = (p) =>
    p.evaluate(() => {
      const col = document.querySelector(".lu-cs-col").getBoundingClientRect();
      const hit = (s) => [...document.querySelectorAll(s)].some((e) => {
        const r = e.getBoundingClientRect();
        return r.width && !(r.right <= col.left || r.left >= col.right || r.bottom <= col.top || r.top >= col.bottom);
      });
      return !hit(".cs-team.enemy .cs-player img, .cs-team.enemy .cs-empty, .cs-team.enemy b, .cs-bans .cs-ban");
    });
  p = await open("?scene=champselect&toasts=0");
  ok2(await clear(p), "loadout: cards keep enemy team and bans visible");
  await p.click(".lu-cs-fold");
  ok2(await p.evaluate(() => getComputedStyle(document.querySelector(".lu-cs-cards")).display === "none"), "Lumen bar folds the cards away");
  await p.reload(); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(600);
  ok2(await p.evaluate(() => document.querySelector(".lu-cs-col").classList.contains("is-folded")), "fold survives a reload");
  await p.click(".lu-cs-fold");
  const bar = await p.$(".lu-cs-bar span");
  const bb = await bar.boundingBox();
  await p.mouse.move(bb.x + 5, bb.y + 5); await p.mouse.down();
  await p.mouse.move(bb.x - 300, bb.y + 120, { steps: 6 }); await p.mouse.up();
  const moved = await p.evaluate(() => document.querySelector(".lu-cs-col").getBoundingClientRect().left);
  ok2(Math.abs(moved - (bb.x - 300 - 9)) < 30, "bar drags the column");
  await p.reload(); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(600);
  const kept = await p.evaluate(() => document.querySelector(".lu-cs-col").getBoundingClientRect().left);
  ok2(Math.abs(kept - moved) < 3, "dragged position survives a reload");
  await p.dblclick(".lu-cs-bar span");
  await p.click(".lu-cs-bar span");
  ok2(await clear(p) && !(await p.evaluate(() => document.querySelector(".lu-cs-col").classList.contains("is-placed"))), "a plain click on the bar does not move it");
  ok2(await clear(p), "double-click puts it back in its default spot");
  await p.close();

  // Real client: the carousel label can disagree with the session (locale,
  // a stale title). For an owned skin the session wins.
  p = await open("?scene=champselect&skin=222004&label=Jinx&toasts=0");
  ok2((await p.textContent(".lu-skincard .lu-card-name")).trim().toLowerCase() === "star guardian jinx", "owned skin: session beats a mismatched carousel label");
  ok2(!(await p.isVisible(".lu-skincard")), "owned skin: no skin row (the client already says so)");
  await p.close();
  // Real client: the title element has another class. Found by its text.
  p = await open("?scene=champselect&skin=222038&sel=222004&nameclass=x-title&toasts=0");
  ok2((await p.textContent(".lu-skincard .lu-card-name")).trim().toLowerCase() === "battle cat jinx" && (await p.isVisible(".lu-skincard")), "unowned preview found by title text, any class");
  await p.close();
  p = await open("?scene=champselect&skin=222038&sel=222004&shadow=1&toasts=0");
  ok2(await p.isVisible(".lu-skincard") && (await p.textContent(".lu-skincard .lu-card-name")).trim().toLowerCase() === "battle cat jinx", "unowned preview found inside a shadow root");
  await p.close();
  p = await open("?scene=champselect&skin=222038&toasts=0");
  ok2((await p.textContent(".lu-skincard .lu-card-name")).trim().toLowerCase() === "battle cat jinx", "unowned skin: carousel preview still shows it");
  ok2(await p.isVisible(".lu-skincard .lu-iconbtn[aria-pressed]"), "unowned skin: wishlist button in the row");
  await p.close();

  p = await open("?scene=champselect&lang=de&skin=222038&toasts=0");
  ok2(!(await p.isVisible("#lu-launcher")), "champ select: no loose launcher by the chat");
  ok2((await p.textContent(".lu-runes")).includes("Runen") && (await p.textContent(".lu-mu-head")).startsWith("Mit"), "German client: champ select panel in German");
  ok2((await p.textContent(".lu-skincard .lu-card-price")).includes("noch"), "German client: time left in German");
  await p.close();

  p = await open("?scene=champselect&pick=1&toasts=0");
  ok2(await clear(p), "pick phase: cards keep enemy team and bans visible");
  await p.click(".lu-pick-row");
  await p.waitForTimeout(200);
  r = (await reqs(p)).find((x) => x.method === "PATCH");
  ok2(r && r.path === "/lol-champ-select/v1/session/actions/3" && typeof r.body.championId === "number" && !("completed" in r.body), "smart pick hovers, never locks");
  await p.close();

  // Game analysis at game start: all ten players, premades by party and by shared games.
  p = await open("?scene=game&lang=de");
  await p.waitForTimeout(600);
  ok2((await p.$$("#lu-players .lu-pl-row")).length === 10, "game analysis: opens at game start with all ten players");
  ok2(await p.evaluate(() => JSON.stringify(window.Lumen._players.groups.map((g) => g.slice().sort()))) === JSON.stringify([["me-0000-synthetic", "pl-412"], ["pl-22", "pl-51"], ["pl-238", "pl-89"]]), "game analysis: premades from party ids and shared recent games");
  ok2((await p.$$("#lu-players .lu-pl-group")).length === 6, "game analysis: premade tags on six players");
  ok2((await p.textContent("#lu-players")).includes("Ohne Rang"), "game analysis: unranked players say so");
  await p.keyboard.press("Escape");
  ok2(!(await p.$("#lu-players")), "game analysis: Escape closes");
  await p.close();

  // Ranked champ select: names are hidden by Riot, so Lumen reads nobody.
  p = await open("?scene=champselect&queue=420&toasts=0");
  await p.waitForTimeout(400);
  ok2(await p.evaluate(() => window.Lumen._players.players.length) === 0 && !(await p.$(".lu-cs-team")), "game analysis: nothing in ranked champ select");
  await p.close();

  // Normal champ select: visible teammates only, opened from the panel.
  p = await open("?scene=champselect&queue=400&toasts=0&lang=de");
  await p.waitForTimeout(600);
  ok2(!!(await p.$(".lu-cs-team")), "game analysis: Team button in normal champ select");
  await p.click(".lu-cs-team");
  ok2((await p.$$("#lu-players .lu-pl-row")).length === 5 && !(await p.$("#lu-players .is-enemy")), "game analysis: only your team in champ select");
  await p.close();

  // Mode selector tweaks (DOM copied from the real client).
  p = await open("?scene=modes&lang=de");
  ok2((await p.textContent(".lu-ms-edit")).includes("Anpassen"), "mode selector: Lumen button in the tab bar");
  await p.click(".lu-ms-edit");
  ok2((await p.$$(".lu-ms-chip")).length === 5 + 5 + 5, "mode selector: an eye on every tab, card and queue");
  await p.click('.game-type-card[data-game-mode="ARAM"] > .lu-ms-chip');
  await p.click('.parties-game-navs-item[data-category="kTraining"] > .lu-ms-chip');
  const flex = await p.$$(".parties-game-type-card-category-div");
  await (await flex[3].$(".lu-ms-chip")).click();
  await p.click('.game-type-card[data-game-mode="CLASSIC"] > .lu-ms-chip');
  ok2(await p.evaluate(() => window.__cardClicks) === 0, "mode selector: eye clicks never reach the client");
  ok2(await p.evaluate(() => JSON.stringify(window.Lumen._modeSelect.hidden)) === JSON.stringify({ navs: ["kTraining"], modes: ["ARAM", "CLASSIC"], queues: ["q440"] }), "mode selector: hidden items keyed by category, game mode and queue id");
  await p.click(".lu-ms-edit");
  const vis = (sel) => p.isVisible(sel);
  ok2(!(await vis('.game-type-card[data-game-mode="ARAM"]')) && !(await vis('.parties-game-navs-item[data-category="kTraining"]')) && !(await flex[3].isVisible()), "mode selector: hidden after Done");
  ok2(await vis('.game-type-card[data-game-mode="CLASSIC"]'), "mode selector: the selected card stays visible");
  ok2(await p.evaluate(() => { const c = [...document.querySelectorAll(".game-type-card")].filter((e) => e.offsetParent); return c.length === 4 && c[1].getBoundingClientRect().left - c[0].getBoundingClientRect().right < 60; }), "mode selector: remaining cards pack from the left");
  await p.reload(); await p.waitForFunction(() => window.__ready); await p.waitForTimeout(800);
  ok2(!(await vis('.game-type-card[data-game-mode="ARAM"]')), "mode selector: survives a reload");
  await p.evaluate(() => window.Lumen.open()); await p.waitForTimeout(300);
  await p.click('#lu-vault [aria-label="Einstellungen"]');
  await p.click('.lu-settings button:has-text("Alles zeigen")');
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  ok2(await vis('.game-type-card[data-game-mode="ARAM"]'), "mode selector: Show all in settings brings everything back");
  ok2(p.__errs.length === 0, "mode selector: no page errors " + p.__errs.join(" "));
  await p.close();

  // Real client: later pages repeat page one. Each game must appear once.
  p = await open("?scene=film&samepage=1");
  ok2(await p.evaluate(() => { const ids = window.Lumen.history.records.map((r) => r.id); return ids.length > 0 && new Set(ids).size === ids.length; }), "history: no duplicate games when the client repeats a page");
  await p.close();

  p = await open("?scene=film");
  const rows = await p.$$(".lu-drow");
  if (rows.length) {
    await rows[0].click();
    ok2((await p.$$(".lu-drow.is-on")).length === 1 && (await p.$$(".lu-snap rect")).length === 9, "death row shows the nine-player snapshot");
  }
  await p.click(".lu-film-tabs .lu-seg-btn:nth-child(2)");
  ok2((await p.$$(".lu-film-insights p")).length >= 1, "death map sentences");
  await p.click(".lu-seg-btn >> text=Late");
  ok2(!!(await p.$(".lu-film-insights p, .lu-empty")), "phase filter renders a result or an honest empty state");
  ok2(p.__errs.length === 0, "film room: no page errors " + p.__errs.join(" | "));
  await p.close();

  p = await open("?scene=home&history=0&fresh=1");
  await p.evaluate(() => { localStorage.removeItem("lumen.history.v1"); window.Lumen.history.records.length = 0; window.Lumen.open({ view: "film" }); });
  ok2(!!(await p.$(".lu-empty")) && !(await p.$(".lu-map")), "film room with no games shows an empty state (Review Focus 1)");
  await p.close();
  await b2.close();
}

{
  const b3 = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const ok3 = (c, m) => console.log(c ? "PASS" : "FAIL", m);
  const open = async (q) => {
    const p = await b3.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto("http://127.0.0.1:8787/" + q);
    await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
    return p;
  };
  const reqs = (p) => p.evaluate(() => window.__requests);
  let p = await open("?scene=tilt");
  ok3((await reqs(p)).some((r) => r.method === "DELETE" && r.path === "/lol-lobby/v2/lobby/matchmaking/search"), "tilt guard cancels a solo queue");
  ok3(!!(await p.$("#lu-tilt")), "tilt guard shows the notice");
  await p.click("#lu-tilt .lu-btn-quiet");
  ok3((await reqs(p)).some((r) => r.method === "POST" && r.path === "/lol-lobby/v2/lobby/matchmaking/search") && !(await p.$("#lu-tilt")), "queue anyway restarts the search");
  await p.evaluate(() => window.Lumen._tilt.onSearch({ searchState: "Searching" }));
  ok3((await reqs(p)).filter((r) => r.method === "DELETE").length === 1, "after queue anyway, no second cancel");
  await p.close();
  p = await open("?scene=tilt&party=1");
  ok3(!(await reqs(p)).some((r) => r.method === "DELETE") && !(await p.$("#lu-tilt")), "party lobby: queue never cancelled (Review Focus 5)");
  ok3((await p.textContent("#mock-toasts")).includes("party"), "party lobby: a warning instead");
  await p.close();
  await b3.close();
}

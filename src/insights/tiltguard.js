// Tilt Guard (opt-in). After N losses in a row in the current session, the
// next queue waits M minutes. In a solo lobby Lumen cancels the search and
// says why, with one click to queue anyway. In a party it only warns, so
// friends are never pulled out of queue by one player's plugin.

import { t as tr, word } from "../i18n.js";
import { get, send, observe, log } from "../lcu.js";
import { h, svg } from "../dom.js";
import { icons } from "../icons.js";
import { getSettings } from "../store.js";
import { history, onHistory } from "./history.js";
import { streakStats, MIN_STREAK } from "./analysis.js";

const SESSION_GAP_MS = 45 * 60e3;
const tg = { overrideUntil: 0, el: null, tick: 0 };

const words = ["zero", "one", "two", "three", "four", "five"];
const say = (n) => word(words[n] || String(n));

export function tiltState(now = Date.now()) {
  const s = getSettings();
  const n = s.tiltLosses || 2;
  const recs = [...history.records].sort((a, b) => b.at - a.at);
  const lastEnd = recs[0] ? recs[0].at + recs[0].dur * 1000 : 0;
  if (!recs.length || now - lastEnd > SESSION_GAP_MS) return { cooldownUntil: 0, losses: 0 };
  let losses = 0;
  for (let i = 0; i < recs.length; i++) {
    if (recs[i].win) break;
    if (i > 0 && recs[i - 1].at - (recs[i].at + recs[i].dur * 1000) > SESSION_GAP_MS) break;
    losses++;
  }
  if (losses < n) return { cooldownUntil: 0, losses };
  return { cooldownUntil: lastEnd + (s.tiltMinutes || 5) * 60e3, losses };
}

const left = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

function close() {
  clearInterval(tg.tick);
  if (tg.el) tg.el.remove();
  tg.el = null;
}

function notice(state) {
  close();
  const n = getSettings().tiltLosses || 2;
  const stats = streakStats(history.records, n);
  const timer = h("span", { class: "lu-tilt-timer" }, left(state.cooldownUntil - Date.now()));
  const queueAnyway = async () => {
    tg.overrideUntil = state.cooldownUntil;
    close();
    await send("POST", "/lol-lobby/v2/lobby/matchmaking/search");
  };
  tg.el = h(
    "div",
    { id: "lu-tilt", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "lu-tilt-title" },
    h(
      "div",
      { class: "lu-tilt-panel" },
      h("div", { class: "lu-tilt-mark" }, svg(icons.mark)),
      h("h2", { id: "lu-tilt-title", class: "lu-tilt-title" }, tr("{n} losses in a row", { n: say(state.losses) }).replace(/^./, (c) => c.toUpperCase())),
      h("p", { class: "lu-tilt-text" }, tr("Lumen paused this queue. Your break ends in "), timer, "."),
      stats.situations >= MIN_STREAK
        ? h("p", { class: "lu-tilt-stat" }, tr("After {n} losses in a row, your next game was a win {w} of {s} times.", { n: say(n), w: stats.nextWins, s: stats.situations }))
        : h("p", { class: "lu-tilt-stat" }, tr("Get up, drink something, look at something far away. The next game will still be there.")),
      h(
        "div",
        { class: "lu-actions" },
        h("button", { class: "lu-btn", onclick: close }, tr("Take the break")),
        h("button", { class: "lu-btn lu-btn-quiet", onclick: queueAnyway }, tr("Queue anyway"))
      ),
      h("p", { class: "lu-tilt-foot" }, tr("You set this up in Lumen’s settings. Turn it off there any time."))
    )
  );
  document.body.append(tg.el);
  tg.el.querySelector(".lu-btn").focus();
  tg.el.addEventListener("keydown", (e) => e.key === "Escape" && close());
  tg.tick = setInterval(() => {
    const ms = state.cooldownUntil - Date.now();
    timer.textContent = left(ms);
    if (ms <= 0) close();
  }, 1000);
}

async function onSearch(state) {
  if (!state || state.searchState !== "Searching") return;
  if (!getSettings().tiltGuard) return;
  const t = tiltState();
  if (!t.cooldownUntil || Date.now() >= t.cooldownUntil || tg.overrideUntil >= t.cooldownUntil) return;
  const lobby = await get("/lol-lobby/v2/lobby", null);
  const members = lobby && Array.isArray(lobby.members) ? lobby.members.length : 1;
  if (members > 1) {
    const msg = tr("{n} losses in a row. You are in a party, so Lumen leaves the queue alone. Your break would end in {left}.", { n: say(t.losses), left: left(t.cooldownUntil - Date.now()) }).replace(/^./, (c) => c.toUpperCase());
    if (window.Toast) window.Toast.success(msg);
    else log(msg);
    tg.overrideUntil = t.cooldownUntil; // warn once per streak
    return;
  }
  await send("DELETE", "/lol-lobby/v2/lobby/matchmaking/search");
  notice(t);
}

export function initTiltGuard() {
  observe("/lol-lobby/v2/lobby/matchmaking/search-state", onSearch);
  onHistory(() => {
    // A new win clears any override for the next streak.
    const t = tiltState();
    if (!t.cooldownUntil) tg.overrideUntil = 0;
  });
}

export const _tilt = { onSearch, tiltState };

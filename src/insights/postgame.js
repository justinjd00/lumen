// After a game: once the finished game shows up in match history, offer the
// Film Room with one button (or open it, if the player asked for that).

import { t } from "../i18n.js";
import { observe, get } from "../lcu.js";
import { h, svg, rescueClicks } from "../dom.js";
import { icons } from "../icons.js";
import { getSettings } from "../store.js";
import { history, syncHistory, recordById } from "./history.js";
import { film } from "./filmroom.js";

let openVault = () => {};
export const setPostgameOpener = (fn) => (openVault = fn);

let el = null;
let timer = 0;
let release = [];

function hide() {
  clearTimeout(timer);
  release.forEach((fn) => fn());
  release = [];
  if (el) el.remove();
  el = null;
}

function show(rec) {
  hide();
  const open = () => {
    film.gameId = rec.id;
    film.mode = "game";
    film.death = -1;
    openVault({ view: "film" });
    hide();
  };
  if (getSettings().filmAuto) return open();
  const openBtn = h(
      "button",
      { class: "lu-postgame-open", type: "button" },
      svg(icons.mark),
      h("span", null, h("b", null, "Film Room"), h("small", null, rec.deaths.length ? t("Your {n} deaths and your lane, on the map", { n: rec.deaths.length }) : t("This game on the map")))
    );
  const closeBtn = h("button", { class: "lu-iconbtn", type: "button", "aria-label": t("Dismiss") }, svg(icons.close));
  el = h("div", { id: "lu-postgame", role: "status" }, openBtn, closeBtn);
  document.body.append(el);
  release = [
    rescueClicks(() => document.querySelector("#lu-postgame .lu-postgame-open"), open),
    rescueClicks(() => document.querySelector("#lu-postgame .lu-iconbtn"), hide),
  ];
  timer = setTimeout(hide, 90000);
}

async function onEndOfGame() {
  const eog = await get("/lol-end-of-game/v1/eog-stats-block", null);
  const gameId = eog && eog.gameId;
  const before = new Set(history.records.map((r) => r.id));
  // Match history can lag a few seconds behind the end of the game.
  for (let i = 0; i < 6; i++) {
    await syncHistory({ reason: "postgame" });
    const rec = gameId ? recordById(gameId) : history.records.find((r) => !before.has(r.id));
    if (rec) return show(rec);
    await new Promise((r) => setTimeout(r, 8000));
  }
}

export function initPostgame() {
  observe("/lol-gameflow/v1/gameflow-phase", (phase) => {
    if (phase === "EndOfGame") onEndOfGame();
    else if (phase === "ChampSelect" || phase === "InProgress") hide();
  });
}

export const _postgame = { onEndOfGame, show };

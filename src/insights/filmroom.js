// Film Room: your last game on the Rift (route, deaths, gold against your
// lane opponent, your best game as a ghost) and the Death Map across all
// games. Lives as a view inside the Vault.

import { t } from "../i18n.js";
import { h, svg, fmt } from "../dom.js";
import { data } from "../data.js";
import { send, get } from "../lcu.js";
import { icons } from "../icons.js";
import { history, recordById, syncHistory } from "./history.js";
import { toMap } from "./rift.js";
import { deathPatterns, bestGame, ghostDiff } from "./analysis.js";

export const film = { gameId: 0, mode: "game", death: -1, ghost: false, champ: 0, phase: "all" };

const MAP_SRC = "/fe/lol-match-history/map11.png";
const QUEUE = { 400: "Normal Draft", 420: "Ranked Solo/Duo", 430: "Normal Blind", 440: "Ranked Flex", 480: "Swiftplay", 490: "Quickplay" };
const SVG_NS = "http://www.w3.org/2000/svg";

const champ = (id) => data.championById.get(id) || null;
const champName = (id) => (champ(id) ? champ(id).name : t("Unknown"));
const champIcon = (id) => (champ(id) ? champ(id).icon : `/lol-game-data/assets/v1/champion-icons/${id}.png`);
export const fillChampNames = (text) => text.replace(/\{champ:(\d+)\}/g, (_, id) => champName(Number(id)));

const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
function ago(ms) {
  const days = Math.floor((Date.now() - ms) / 864e5);
  if (days <= 0) return t("today");
  if (days === 1) return t("yesterday");
  return t("{n} days ago", { n: days });
}

function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v);
  for (const k of kids.flat()) if (k) el.append(k);
  return el;
}
const pt = (x, y) => {
  const { u, v } = toMap(x, y);
  return [Math.round(u * 1000), Math.round(v * 1000)];
};

let rerender = () => {};

// ---------------- map ----------------

function mapLayer(rec, ghostRec) {
  const overlay = s("svg", { class: "lu-map-svg", viewBox: "0 0 1000 1000", "aria-hidden": "true" });
  // Drawn Rift, only visible when the client's map art fails to load.
  const lane = (pts) => s("polyline", { points: pts.map(([x, y]) => pt(x, y).join(",")).join(" ") });
  overlay.append(
    s(
      "g",
      { class: "lu-vector" },
      lane([[1300, 2000], [1300, 13500], [12900, 13600]]),
      lane([[2000, 1300], [13600, 1300], [13600, 12900]]),
      lane([[2000, 2000], [12900, 12900]]),
      s("polyline", { class: "lu-vector-river", points: [[2600, 12300], [7400, 7400], [12300, 2600]].map(([x, y]) => pt(x, y).join(",")).join(" ") })
    )
  );
  overlay.append(
    s(
      "defs",
      {},
      s("radialGradient", { id: "lu-heat" }, s("stop", { offset: "0%", "stop-color": "var(--lu-heat)", "stop-opacity": "1" }), s("stop", { offset: "100%", "stop-color": "var(--lu-heat)", "stop-opacity": "0" }))
    )
  );

  if (film.mode === "deaths") {
    const deaths = scopedRecords().flatMap((r) => r.deaths);
    const op = Math.max(0.07, Math.min(0.35, 14 / Math.max(1, deaths.length)));
    const g = s("g", { class: "lu-heat" });
    for (const d of deaths) {
      const [x, y] = pt(d.x, d.y);
      g.append(s("circle", { cx: x, cy: y, r: 46, fill: "url(#lu-heat)", "fill-opacity": op.toFixed(3) }));
    }
    for (const d of deaths) {
      const [x, y] = pt(d.x, d.y);
      g.append(s("circle", { class: "lu-heat-dot", cx: x, cy: y, r: 2.2 }));
    }
    overlay.append(g);
    return overlay;
  }

  if (!rec) return overlay;
  const route = rec.min.slice(1).map((m) => pt(m.x, m.y));
  if (ghostRec) {
    const gr = ghostRec.min.slice(1, rec.min.length).map((m) => pt(m.x, m.y));
    overlay.append(s("polyline", { class: "lu-ghost-line", points: gr.map((p) => p.join(",")).join(" ") }));
    gr.forEach(([x, y], i) => overlay.append(s("circle", { class: "lu-ghost-dot", cx: x, cy: y, r: 5 }, s("title", {}, document.createTextNode(`Best game, ${i + 1}:00`)))));
  }
  overlay.append(s("polyline", { class: "lu-route-line", points: route.map((p) => p.join(",")).join(" ") }));
  route.forEach(([x, y], i) => overlay.append(s("circle", { class: "lu-route-dot", cx: x, cy: y, r: 4 }, s("title", {}, document.createTextNode(`${i + 1}:00`)))));

  const sel = rec.deaths[film.death];
  if (sel) {
    const g = s("g", { class: "lu-snap" });
    for (const p of sel.snap || []) {
      const [x, y] = pt(p.x, p.y);
      g.append(
        s("rect", { x: x - 26, y: y - 26, width: 52, height: 52, class: p.ally ? "lu-snap-ally" : "lu-snap-enemy" }),
        s("image", { href: champIcon(p.champ), x: x - 24, y: y - 24, width: 48, height: 48 }, s("title", {}, document.createTextNode(`${champName(p.champ)}, ${p.ally ? t("ally") : t("enemy")}`)))
      );
    }
    overlay.append(g);
  }

  // Labels for nearby deaths would overlap: nudge each one to a free slot.
  const placed = [];
  const slots = [[24, -14], [24, 34], [-90, -14], [-90, 34], [24, 70], [-90, 70]];
  rec.deaths.forEach((d, i) => {
    const [x, y] = pt(d.x, d.y);
    const on = i === film.death;
    const [lx, ly] = slots.find(([dx, dy]) => placed.every(([px, py]) => Math.abs(px - (x + dx)) > 80 || Math.abs(py - (y + dy)) > 30)) || slots[0];
    placed.push([x + lx, y + ly]);
    const g = s(
      "g",
      { class: "lu-death" + (on ? " is-on" : ""), transform: `translate(${x} ${y})`, tabindex: "-1" },
      s("circle", { r: 20, class: "lu-death-hit" }),
      s("path", { d: "M-10 -10 L10 10 M10 -10 L-10 10", class: "lu-death-x" }),
      s("text", { x: lx, y: ly, class: "lu-death-t" }, document.createTextNode(mmss(d.t)))
    );
    g.addEventListener("click", () => {
      film.death = on ? -1 : i;
      rerender();
    });
    overlay.append(g);
  });
  return overlay;
}

function mapView(rec, ghostRec) {
  const img = h("img", { class: "lu-map-img", src: MAP_SRC, alt: "", draggable: "false" });
  const wrap = h("div", { class: "lu-map" }, img, mapLayer(rec, ghostRec));
  img.addEventListener("error", () => wrap.classList.add("is-vector"), { once: true });
  return wrap;
}

// ---------------- gold strip ----------------

function strip(rec, ghostRec) {
  const useGhost = ghostRec && film.ghost;
  const series = useGhost
    ? (ghostDiff(rec, ghostRec) || { perMin: [] }).perMin.map((p) => p.cs)
    : rec.oppMin
      ? rec.min.map((m, i) => m.g - (rec.oppMin[i] ? rec.oppMin[i].g : m.g))
      : null;
  if (film.mode === "deaths") return null;
  if (!series || series.length < 3) {
    return h("div", { class: "lu-strip is-empty" }, h("span", { class: "lu-strip-label" }, rec.oppMin ? "" : "No clear lane opponent in this game, so there is no lane comparison."));
  }
  const max = Math.max(useGhost ? 20 : 1000, ...series.map(Math.abs));
  const n = series.length - 1;
  const X = (i) => (i / n) * 1000;
  const Y = (v) => 50 - (v / max) * 44;
  const line = series.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const area = `0,50 ${line} 1000,50`;
  const chart = s(
    "svg",
    { class: "lu-strip-svg", viewBox: "0 0 1000 100", preserveAspectRatio: "none", "aria-hidden": "true" },
    s("defs", {}, s("clipPath", { id: "lu-up" }, s("rect", { x: 0, y: 0, width: 1000, height: 50 })), s("clipPath", { id: "lu-down" }, s("rect", { x: 0, y: 50, width: 1000, height: 50 }))),
    s("polygon", { points: area, class: "lu-strip-up", "clip-path": "url(#lu-up)" }),
    s("polygon", { points: area, class: "lu-strip-down", "clip-path": "url(#lu-down)" }),
    s("line", { x1: 0, x2: 1000, y1: 50, y2: 50, class: "lu-strip-zero" }),
    s("polyline", { points: line, class: "lu-strip-line" })
  );
  const ticks = [];
  for (let m = 5; m < series.length; m += 5) ticks.push(h("span", { style: { left: `${(m / n) * 100}%` } }, `${m}`));
  const label = useGhost ? t("CS against your best game") : t("Gold against {champ}", { champ: champName(rec.opp.champ) });
  return h(
    "div",
    { class: "lu-strip" },
    h("div", { class: "lu-strip-head" }, h("span", { class: "lu-strip-label" }, label), h("span", { class: "lu-strip-legend" }, h("i", { class: "is-up" }), t("ahead"), h("i", { class: "is-down" }), t("behind"))),
    h("div", { class: "lu-strip-chart" }, chart, h("div", { class: "lu-strip-ticks" }, ticks))
  );
}

function laneSentence(rec) {
  if (!rec.oppMin) return null;
  const diff = rec.min.map((m, i) => m.g - (rec.oppMin[i] ? rec.oppMin[i].g : m.g));
  const name = champName(rec.opp.champ);
  const parts = [];
  if (diff.length > 10) {
    const d = Math.round(diff[10] / 10) * 10;
    if (Math.abs(d) < 150) parts.push(t("At 10:00 you were even with {name}.", { name }));
    else parts.push(t(d > 0 ? "At 10:00 you were {n} gold ahead of {name}." : "At 10:00 you were {n} gold behind {name}.", { n: fmt(Math.abs(d)), name }));
  }
  let flip = -1;
  for (let i = diff.length - 1; i > 10; i--) {
    if (Math.sign(diff[i]) !== Math.sign(diff[i - 1]) && diff[i] !== 0) {
      flip = i;
      break;
    }
  }
  if (flip > 0) parts.push(diff[flip] > 0 ? t("You took the lead at {m}:00 and kept it.", { m: flip }) : t("{name} took the lead at {m}:00.", { name, m: flip }));
  return parts.join(" ");
}

// ---------------- story column ----------------

function deathRow(d, i) {
  const others = d.attackers - 1;
  const count = t(["", "one other", "two others", "three others", "four others"][others] || "{n} others", { n: others });
  const who = others ? t("{killer} and {count}", { killer: champName(d.killer), count }) : `${champName(d.killer)}, ${t("alone")}`;
  const note = !d.allyNear ? t("No teammate nearby.") : "";
  return h(
    "button",
    {
      class: "lu-drow" + (i === film.death ? " is-on" : ""),
      "aria-pressed": i === film.death ? "true" : "false",
      onclick: () => {
        film.death = film.death === i ? -1 : i;
        rerender();
      },
    },
    h("span", { class: "lu-drow-t" }, mmss(d.t)),
    h("img", { class: "lu-drow-icon", src: champIcon(d.killer), alt: "" }),
    h("span", { class: "lu-drow-text" }, h("span", null, who), note ? h("small", null, note) : null),
    d.attackers >= 2 ? h("span", { class: "lu-drow-odds" }, `${d.attackers} vs 1`) : null
  );
}

function thisGameStory(rec, ghostRec, ghostInfo) {
  const lane = laneSentence(rec);
  return [
    h(
      "div",
      { class: "lu-film-head" },
      h("h2", { class: "lu-film-result" + (rec.win ? " is-win" : "") }, rec.win ? t("Victory") : t("Defeat")),
      h("p", { class: "lu-film-meta" }, [champName(rec.champ), mmss(rec.dur), t(QUEUE[rec.queue] || "Summoner's Rift"), ago(rec.at)].join("  ·  ")),
      h("p", { class: "lu-film-kda" }, `${rec.kda[0]} / ${rec.kda[1]} / ${rec.kda[2]}`)
    ),
    lane ? h("p", { class: "lu-film-lane" }, lane) : null,
    ghostRec
      ? h(
          "label",
          { class: "lu-toggle lu-ghost-toggle" },
          h("input", { type: "checkbox", checked: film.ghost, onchange: (e) => ((film.ghost = e.target.checked), rerender()) }),
          h("span", { class: "lu-toggle-box" }),
          t("Compare with your best {champ} game", { champ: champName(rec.champ) })
        )
      : null,
    film.ghost && ghostInfo && ghostInfo.headline ? h("p", { class: "lu-film-ghost" }, ghostInfo.headline) : null,
    h("h3", { class: "lu-group-title" }, rec.deaths.length ? `${t("Deaths")} (${rec.deaths.length})` : t("Deaths")),
    rec.deaths.length ? h("div", { class: "lu-drows" }, rec.deaths.map(deathRow)) : h("p", { class: "lu-empty-small" }, t("You did not die this game.")),
    h(
      "div",
      { class: "lu-actions" },
      h("button", { class: "lu-btn lu-btn-quiet", onclick: (e) => watchReplay(rec, e.currentTarget) }, svg(icons.play), t("Watch replay"))
    ),
  ];
}

const phaseOk = (t) => film.phase === "all" || (film.phase === "laning" ? t < 840 : film.phase === "mid" ? t >= 840 && t <= 1500 : t > 1500);

// Records narrowed to the Death Map's champion and phase filters.
function scopedRecords() {
  return history.records
    .filter((r) => !film.champ || r.champ === film.champ)
    .map((r) => ({ ...r, deaths: r.deaths.filter((d) => phaseOk(d.t)) }));
}

function seg(options, value, onPick, label) {
  return h(
    "div",
    { class: "lu-seg", role: "radiogroup", "aria-label": label },
    options.map(([v, text]) =>
      h("button", { class: "lu-seg-btn" + (v === value ? " is-on" : ""), role: "radio", "aria-checked": v === value ? "true" : "false", onclick: () => onPick(v) }, text)
    )
  );
}

function deathMapStory() {
  const recs = history.records;
  const byChamp = new Map();
  recs.forEach((r) => byChamp.set(r.champ, (byChamp.get(r.champ) || 0) + 1));
  const top = [...byChamp.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => [c, champName(c)]);
  const sel = scopedRecords();
  const pat = deathPatterns(sel);
  return [
    h("div", { class: "lu-film-head" }, h("h2", { class: "lu-film-result" }, t("Death Map")), h("p", { class: "lu-film-meta" }, t("{n} deaths in {g} games", { n: pat.total, g: sel.length }))),
    h("div", { class: "lu-film-filters" }, seg([[0, t("All champions")], ...top], film.champ, (v) => ((film.champ = v), rerender()), "Champion"), seg([["all", t("Whole game")], ["laning", t("Laning")], ["mid", t("Mid game")], ["late", t("Late")]], film.phase, (v) => ((film.phase = v), rerender()), "Phase")),
    pat.sentences.length
      ? h("div", { class: "lu-film-insights" }, pat.sentences.map((t) => h("p", null, t)))
      : h("p", { class: "lu-empty" }, t("Lumen needs at least 15 deaths to see a pattern. This selection has {n}.", { n: pat.total })),
  ];
}

// ---------------- replay ----------------

async function watchReplay(rec, btn) {
  btn.disabled = true;
  const body = { componentType: "replay-button_match-history" };
  const first = rec.deaths[film.death] || rec.deaths[0];
  toast(t("Getting the replay ready.") + (first ? " " + t(film.death >= 0 ? "Jump to {t} for this death." : "Jump to {t} for your first death.", { t: mmss(first.t) }) : ""));
  await send("POST", `/lol-replays/v1/rofls/${rec.id}/download/graceful`, body);
  for (let i = 0; i < 30; i++) {
    const meta = await get(`/lol-replays/v1/metadata/${rec.id}`, null);
    if (meta && meta.state === "watch") break;
    if (meta && /lost|incompatible|error|unsupported/i.test(meta.state || "")) {
      toast(t("This replay is not available any more. Replays expire with each patch."), true);
      btn.disabled = false;
      return;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  const ok = await send("POST", `/lol-replays/v1/rofls/${rec.id}/watch`, body);
  if (!ok) toast(t("The client could not start the replay. Try again from Match History."), true);
  btn.disabled = false;
}

function toast(msg, isError) {
  const T = window.Toast;
  if (T) return isError ? T.error(msg) : T.success(msg);
  console.log("[Lumen]", msg);
}

// ---------------- view ----------------

function gameRail() {
  return h(
    "div",
    { class: "lu-rail" },
    h(
      "div",
      { class: "lu-film-tabs" },
      seg([["game", t("Games")], ["deaths", t("Death Map")]], film.mode, (v) => ((film.mode = v), (film.death = -1), rerender()), t("Film Room view"))
    ),
    h(
      "div",
      { class: "lu-rail-list", role: "listbox", "aria-label": "Your games" },
      history.records.map((r) =>
        h(
          "button",
          {
            class: "lu-champ lu-game" + (r.id === film.gameId && film.mode === "game" ? " is-active" : ""),
            role: "option",
            "aria-selected": r.id === film.gameId ? "true" : "false",
            onclick: () => {
              film.gameId = r.id;
              film.mode = "game";
              film.death = -1;
              rerender();
            },
          },
          h("img", { src: champIcon(r.champ), alt: "", loading: "lazy" }),
          h("span", { class: "lu-champ-name" }, h("span", { class: r.win ? "lu-win" : "lu-loss" }, r.win ? t("Victory") : t("Defeat")), h("small", null, ago(r.at))),
          h("span", { class: "lu-champ-count" }, `${r.kda[0]}/${r.kda[1]}/${r.kda[2]}`)
        )
      )
    )
  );
}

function emptyState() {
  const p = history.progress;
  let msg;
  if (history.syncing) msg = p.total ? t("Reading your last games. {done} of {total} done.", { done: p.done, total: p.total }) : t("Looking for your recent games.");
  else if (history.lastError) msg = t("Lumen could not read your match history right now. It tries again after your next game.");
  else msg = t("No Summoner's Rift games found yet. Play one and Lumen builds your Film Room from it.");
  return h(
    "div",
    { class: "lu-body is-solo" },
    h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, "Film Room"),
      h("p", { class: "lu-empty" }, msg),
      !history.syncing ? h("div", { class: "lu-actions" }, h("button", { class: "lu-btn", onclick: () => syncHistory({ reason: "button" }) }, "Read my games")) : null
    )
  );
}

export function currentFilmRecord() {
  return recordById(film.gameId) || history.records[0] || null;
}

export function filmRoomView(onChange) {
  rerender = onChange;
  if (!history.records.length) return emptyState();
  const rec = currentFilmRecord();
  if (rec && film.gameId !== rec.id) film.gameId = rec.id;
  const ghostRec = rec && rec.min.length >= 11 ? bestGame(history.records, rec.champ, rec.id) : null;
  if (!ghostRec) film.ghost = false;
  const ghostInfo = ghostRec ? ghostDiff(rec, ghostRec) : null;
  const story = film.mode === "deaths" ? deathMapStory() : thisGameStory(rec, ghostRec, ghostInfo);
  const main = h(
    "div",
    { class: "lu-film-main" + (film.mode === "deaths" ? " is-deaths" : "") },
    mapView(rec, film.ghost ? ghostRec : null),
    h("div", { class: "lu-film-story" }, story),
    strip(rec, film.ghost ? ghostRec : null)
  );
  sizeMap(main);
  return h("div", { class: "lu-body lu-film" }, gameRail(), main);
}

// The map is square and as tall as its row. The client's Chromium does not
// size a grid column from aspect-ratio, so the column width is set from the
// measured height once the view is in the page (and again on resize).
function sizeMap(main) {
  const apply = () => {
    if (!main.isConnected) return;
    const map = main.querySelector(".lu-map");
    const hgt = map ? Math.round(map.getBoundingClientRect().height) : 0;
    if (hgt > 0) main.style.setProperty("--lu-map", `${hgt}px`);
  };
  requestAnimationFrame(() => requestAnimationFrame(apply));
  if (!sizeMap.bound) {
    sizeMap.bound = true;
    window.addEventListener("resize", () => document.querySelectorAll(".lu-film-main").forEach((m) => {
      const map = m.querySelector(".lu-map");
      if (map) m.style.setProperty("--lu-map", `${Math.round(map.getBoundingClientRect().height)}px`);
    }));
  }
}

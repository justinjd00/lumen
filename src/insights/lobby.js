// Game analysis modal. At game start it shows all ten players (names are
// public from the loading screen on): rank, last games, KDA, record on the
// champion they picked, main role, streak and premade groups. In champ select
// it shows only teammates whose names the client itself shows (not in ranked
// queues, where Riot hides them on purpose); Lumen never reveals hidden names.
// Everything comes from the client's own LCU, paced, one player at a time.

import { get, observe, log } from "../lcu.js";
import { h, svg, fill } from "../dom.js";
import { icons } from "../icons.js";
import { data } from "../data.js";
import { getSettings } from "../store.js";
import { t } from "../i18n.js";
import { rankOf, playerStats, premades } from "./players.js";

// Queues whose champ select hides names: never analysed before the game.
const HIDDEN_NAME_QUEUES = new Set([420, 440, 4310, 4320, 700, 720, 740, 741]);
const GROUP_COLORS = ["#c8aa6e", "#0acbe6", "#b46cff", "#e8a15a"];
const PACE = () => (typeof window.__LUMEN_PACE === "number" ? window.__LUMEN_PACE : 120);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const lb = { el: null, key: "", players: [], groups: [], queue: 0, context: "", loading: false, me: "" };
// puuid -> { ranked, list, at }: a teammate read in champ select is not read
// again at game start.
const cache = new Map();
const changeListeners = new Set();
export const onPlayersChange = (fn) => (changeListeners.add(fn), () => changeListeners.delete(fn));
const CACHE_MS = 20 * 60e3;

const champ = (id) => data.championById.get(id) || null;
const champName = (id) => (champ(id) ? champ(id).name : "");
const champIcon = (id) => (champ(id) ? champ(id).icon : `/lol-game-data/assets/v1/champion-icons/${id || -1}.png`);

// ---------- data ----------

async function analyse(players) {
  const shared = new Map();
  for (const p of players) {
    if (lb.players !== players) return; // a newer lobby replaced this one
    p.loading = true;
    render();
    const hit = cache.get(p.puuid);
    const fresh = hit && Date.now() - hit.at < CACHE_MS;
    const [ranked, list] = fresh
      ? [hit.ranked, hit.list]
      : await Promise.all([
          get(`/lol-ranked/v1/ranked-stats/${p.puuid}`, null),
          get(`/lol-match-history/v1/products/lol/${p.puuid}/matches?begIndex=0&endIndex=19`, null),
        ]);
    if (!fresh && (ranked || list)) cache.set(p.puuid, { ranked, list, at: Date.now() });
    p.rank = rankOf(ranked);
    p.stats = playerStats(list, p.champ);
    p.games = p.stats.ids;
    for (const g of (list && list.games && list.games.games) || []) {
      const me = g.participants && g.participants[0];
      if (me) shared.set(`${g.gameId}:${p.puuid}`, me.teamId);
    }
    p.loading = false;
    p.done = true;
    render();
    if (!fresh) await sleep(PACE());
  }
  lb.groups = [...premades(players.filter((p) => p.team === "one"), shared), ...premades(players.filter((p) => p.team === "two"), shared)];
  render();
}

function fromGameflow(session) {
  const gd = (session && session.gameData) || {};
  const toPlayer = (team) => (p) =>
    p && p.puuid
      ? { puuid: p.puuid, name: p.gameName || p.summonerName || "", tag: p.tagLine || "", champ: p.championId || 0, position: (p.selectedPosition || "").toLowerCase(), partyId: p.teamParticipantId || 0, team }
      : null;
  const one = (gd.teamOne || []).map(toPlayer("one")).filter(Boolean);
  const two = (gd.teamTwo || []).map(toPlayer("two")).filter(Boolean);
  // "one" is always the player's own team.
  const mineInTwo = two.some((p) => p.puuid === lb.me);
  return { key: `game:${gd.gameId || ""}`, queue: (gd.queue && gd.queue.id) || 0, players: mineInTwo ? [...two.map((p) => ({ ...p, team: "one" })), ...one.map((p) => ({ ...p, team: "two" }))] : [...one, ...two] };
}

// Champ select: teammates the client shows by name, nobody else.
function fromChampSelect(session, queue) {
  if (HIDDEN_NAME_QUEUES.has(queue)) return null;
  const players = (session.myTeam || [])
    .filter((p) => p.puuid && p.nameVisibilityType !== "HIDDEN")
    .map((p) => ({ puuid: p.puuid, name: p.gameName || "", tag: p.tagLine || "", champ: p.championId || p.championPickIntent || 0, position: (p.assignedPosition || "").toLowerCase(), partyId: 0, team: "one" }));
  return players.length ? { key: `cs:${session.gameId || ""}`, queue, players } : null;
}

async function start(next, context) {
  if (!next || !next.players.length) return;
  if (lb.key === next.key) return; // already analysed this lobby
  lb.key = next.key;
  lb.queue = next.queue;
  lb.context = context;
  lb.players = next.players;
  lb.groups = [];
  changeListeners.forEach((fn) => fn());
  analyse(next.players).catch((e) => log("players: " + e));
}

// ---------- view ----------

const POS = { top: "Top", jungle: "Jungle", middle: "Mid", mid: "Mid", bottom: "Bot", bot: "Bot", utility: "Support", support: "Support" };
const tierWord = (tier) => t(tier.charAt(0) + tier.slice(1).toLowerCase());

function pips(results) {
  return h("span", { class: "lu-pips lu-pips-10" }, results.slice(0, 10).reverse().map((w) => h("i", { class: w ? "is-w" : "" })));
}

function groupOf(puuid) {
  const i = lb.groups.findIndex((g) => g.includes(puuid));
  return i < 0 ? null : { i, color: GROUP_COLORS[i % GROUP_COLORS.length] };
}

function playerRow(p) {
  const grp = groupOf(p.puuid);
  const s = p.stats;
  const rank = p.rank
    ? h("span", { class: `lu-pl-rank tier-${p.rank.tier.toLowerCase()}` }, `${tierWord(p.rank.tier)}${p.rank.division ? " " + p.rank.division : ""}`, h("small", null, `${p.rank.lp} LP${p.rank.queue === "flex" ? " · Flex" : ""}`))
    : p.done
      ? h("span", { class: "lu-pl-rank is-none" }, t("Unranked"))
      : null;
  const role = s && s.role ? s.role : p.position;
  const row = h(
    "li",
    { class: "lu-pl-row" + (p.puuid === lb.me ? " is-me" : "") + (p.loading ? " is-loading" : "") + (grp ? " is-grouped" : "") },
    h("img", { class: "lu-pl-champ", src: champIcon(p.champ), alt: "" }),
    h(
      "div",
      { class: "lu-pl-who" },
      h("b", null, p.name || t("Player"), p.tag ? h("small", null, `#${p.tag}`) : null),
      h("span", { class: "lu-pl-sub" }, [POS[role] || "", champName(p.champ)].filter(Boolean).join(" · "), grp ? h("em", { class: "lu-pl-group" }, t("Premade {n}", { n: String.fromCharCode(65 + grp.i) })) : null)
    ),
    rank,
    s && s.games
      ? h(
          "div",
          { class: "lu-pl-form" },
          pips(s.results),
          h("span", { class: "lu-pl-wr" + (s.wins / s.games >= 0.55 ? " is-hot" : s.wins / s.games <= 0.42 ? " is-cold" : "") }, `${Math.round((s.wins / s.games) * 100)}%`, h("small", null, `${s.wins}/${s.games}`))
        )
      : h("div", { class: "lu-pl-form is-empty" }, p.done ? t("No recent games") : ""),
    s && s.games
      ? h(
          "div",
          { class: "lu-pl-facts" },
          h("span", null, h("b", null, s.kda.toFixed(1)), " KDA"),
          p.champ ? h("span", null, h("b", null, `${s.champ.wins}/${s.champ.games}`), ` ${champName(p.champ)}`) : null,
          Math.abs(s.streak) >= 3 ? h("span", { class: s.streak > 0 ? "is-hot" : "is-cold" }, t(s.streak > 0 ? "{n} wins in a row" : "{n} losses in a row", { n: Math.abs(s.streak) })) : null
        )
      : null
  );
  if (grp) row.style.setProperty("--lu-group", grp.color);
  return row;
}

function team(label, cls, list) {
  return h("section", { class: `lu-pl-team ${cls}` }, h("h3", null, label), h("ol", { class: "lu-pl-list" }, list.map(playerRow)));
}

function render() {
  if (!lb.el) return;
  const mine = lb.players.filter((p) => p.team === "one");
  const theirs = lb.players.filter((p) => p.team === "two");
  const busy = lb.players.some((p) => !p.done);
  fill(
    lb.el.querySelector(".lu-pl-body"),
    team(t("Your team"), "is-ally", mine),
    theirs.length ? team(t("Enemy team"), "is-enemy", theirs) : h("p", { class: "lu-pl-note" }, t("Enemy names stay hidden until the game loads. Lumen shows them then."))
  );
  fill(
    lb.el.querySelector(".lu-pl-meta"),
    busy ? t("Reading players…") : lb.groups.length ? t(lb.groups.length === 1 ? "1 premade group" : "{n} premade groups", { n: lb.groups.length }) : t("No premades found"),
    " · ",
    t("Last 20 games per player")
  );
}

export function openPlayers() {
  if (!lb.players.length) return false;
  if (!lb.el) {
    lb.el = h(
      "div",
      { id: "lu-players", role: "dialog", "aria-modal": "true", "aria-label": t("Game analysis") },
      h(
        "div",
        { class: "lu-pl-panel" },
        h(
          "header",
          { class: "lu-pl-head" },
          svg(icons.mark),
          h("div", null, h("h2", null, t("Game analysis")), h("p", { class: "lu-pl-meta" })),
          h("button", { class: "lu-iconbtn", "aria-label": t("Close"), onclick: closePlayers }, svg(icons.close))
        ),
        h("div", { class: "lu-pl-body" })
      )
    );
    lb.el.addEventListener("click", (e) => e.target === lb.el && closePlayers());
    document.body.append(lb.el);
    window.addEventListener("keydown", onKey, true);
    const close = lb.el.querySelector(".lu-pl-head .lu-iconbtn");
    if (close) close.focus();
  }
  render();
  return true;
}

function onKey(e) {
  if (e.key !== "Escape" || !lb.el) return;
  e.stopPropagation();
  closePlayers();
}

export function closePlayers() {
  if (lb.el) lb.el.remove();
  lb.el = null;
  window.removeEventListener("keydown", onKey, true);
}

export const hasPlayers = () => lb.players.length > 0;

// ---------- wiring ----------

export function initPlayers() {
  get("/lol-summoner/v1/current-summoner", null).then((s) => (lb.me = (s && s.puuid) || ""));
  observe("/lol-gameflow/v1/gameflow-phase", async (phase) => {
    if (phase !== "InProgress" && phase !== "GameStart") return;
    if (getSettings().playerAnalysis === false) return;
    const next = fromGameflow(await get("/lol-gameflow/v1/session", null));
    if (next.players.length < 2) return; // practice tool, bots only
    await start(next, "game");
    if (getSettings().playerAnalysisAuto !== false) openPlayers();
  });
  observe("/lol-champ-select/v1/session", async (session, event) => {
    if (!session || (event && event.eventType === "Delete")) return;
    if (getSettings().playerAnalysis === false) return;
    const flow = await get("/lol-gameflow/v1/session", null);
    const queue = (flow && flow.gameData && flow.gameData.queue && flow.gameData.queue.id) || 0;
    const next = fromChampSelect(session, queue);
    if (next && next.players.length > 1) start(next, "champselect");
  });
}

// For tests.
export const _players = lb;

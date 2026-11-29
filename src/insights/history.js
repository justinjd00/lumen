// Local match history engine. Pulls your recent Summoner's Rift games from
// the client, turns each into a compact GameRecord and keeps them in
// DataStore. Raw timelines are never stored. Never syncs during champ select
// or a game, so it cannot slow anything time-critical.

import { get, observe, log, warn } from "../lcu.js";
import { getSettings, loadKey, saveKey } from "../store.js";
import { buildRecord, findMe, isRiftQueue } from "./record.js";

const KEY = "lumen.history.v1";
const NO_SYNC = new Set(["ChampSelect", "GameStart", "InProgress", "Reconnect"]);
const PAGE = 20;
// The preview harness sets window.__LUMEN_PACE = 0 to skip the pacing.
const pace = () => (typeof window !== "undefined" && typeof window.__LUMEN_PACE === "number" ? window.__LUMEN_PACE : 300);

export const history = {
  records: dedupe(loadKey(KEY, []) || []),
  syncing: false,
  progress: { done: 0, total: 0 },
  lastError: null,
};

const listeners = new Set();
export const onHistory = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const emit = () => listeners.forEach((fn) => { try { fn(history); } catch (e) { warn("history listener", e); } });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const missing = new Set(); // games without a timeline this client session
let phase = "None";
let running = null;

export const recordById = (id) => history.records.find((r) => r.id === id) || null;

export function clearHistory() {
  history.records = [];
  saveKey(KEY, []);
  emit();
}

// One record per game id (older versions could store a game more than once).
function dedupe(list) {
  const seen = new Set();
  return list.filter((r) => r && !seen.has(r.id) && seen.add(r.id));
}

function persist() {
  const n = getSettings().historyWindow || 50;
  history.records = dedupe(history.records);
  history.records.sort((a, b) => b.at - a.at);
  history.records = history.records.slice(0, n);
  saveKey(KEY, history.records);
}

// The client can answer a later page with the same games again, so games are
// keyed by id and paging stops once a page brings nothing new.
async function listRiftGames(want) {
  const out = new Map();
  for (let beg = 0; beg < want * 3 && out.size < want; beg += PAGE) {
    const page = await get(`/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=${beg}&endIndex=${beg + PAGE - 1}`, null);
    const games = page && page.games && Array.isArray(page.games.games) ? page.games.games : [];
    if (!games.length) break;
    let fresh = 0;
    for (const g of games) {
      if (out.has(g.gameId)) continue;
      fresh++;
      if (g.mapId === 11 && isRiftQueue(g.queueId)) out.set(g.gameId, g);
    }
    if (!fresh || games.length < PAGE) break;
  }
  return [...out.values()].slice(0, want);
}

export function syncHistory({ reason = "manual" } = {}) {
  if (running) return running;
  if (NO_SYNC.has(phase)) return Promise.resolve(history);
  running = (async () => {
    history.syncing = true;
    history.lastError = null;
    emit();
    try {
      const summoner = await get("/lol-summoner/v1/current-summoner", null);
      const puuid = summoner && summoner.puuid;
      if (!puuid) throw new Error("no summoner");
      const want = getSettings().historyWindow || 50;
      const listed = await listRiftGames(want);
      const known = new Set(history.records.map((r) => r.id));
      const todo = listed.filter((g) => !known.has(g.gameId) && !missing.has(g.gameId));
      history.progress = { done: 0, total: todo.length };
      emit();
      for (const g of todo) {
        if (NO_SYNC.has(phase)) break; // a queue popped: stop and continue later
        const game = await get(`/lol-match-history/v1/games/${g.gameId}`, null);
        await sleep(pace() / 2);
        const timeline = game ? await get(`/lol-match-history/v1/game-timelines/${g.gameId}`, null) : null;
        const rec = buildRecord(game, timeline, findMe(game, puuid));
        if (rec && !history.records.some((r) => r.id === rec.id)) history.records.push(rec);
        else missing.add(g.gameId);
        history.progress.done++;
        if (history.progress.done % 5 === 0) persist();
        emit();
        await sleep(pace());
      }
      persist();
      log(`history: ${history.records.length} games (${reason})`);
    } catch (e) {
      history.lastError = String(e && e.message ? e.message : e);
      warn("history sync failed", e);
    } finally {
      history.syncing = false;
      running = null;
      emit();
    }
    return history;
  })();
  return running;
}

// Champion facts for Smart Pick: damage type and durability from game data.
const facts = new Map();
export async function champFacts(ids) {
  const need = [...new Set(ids)].filter((id) => id > 0 && !facts.has(id));
  await Promise.all(
    need.map(async (id) => {
      const c = await get(`/lol-game-data/assets/v1/champions/${id}.json`, null);
      if (c && c.tacticalInfo) facts.set(id, { damage: c.tacticalInfo.damageType, durability: (c.playstyleInfo && c.playstyleInfo.durability) || 1 });
    })
  );
  return facts;
}

export const getPhase = () => phase;

export function initHistory() {
  get("/lol-gameflow/v1/gameflow-phase", "None").then((p) => (phase = p || "None"));
  observe("/lol-gameflow/v1/gameflow-phase", (p) => {
    const before = phase;
    phase = p || "None";
    // Back in the lobby or post-game: pick up the game that just ended.
    if (before !== phase && (phase === "EndOfGame" || phase === "Lobby" || phase === "None")) setTimeout(() => syncHistory({ reason: phase }), 4000);
    emit();
  });
  setTimeout(() => syncHistory({ reason: "start" }), 6000);
}

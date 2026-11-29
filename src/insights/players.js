// Player analysis: pure functions that turn one player's ranked entry and
// recent match list (as the client returns them) into a compact card, and a
// team into premade groups. No DOM, no requests: see lobby.js for that.

const RANK_ORDER = ["IRON", "BRONZE", "SILVER", "GOLD", "PLATINUM", "EMERALD", "DIAMOND", "MASTER", "GRANDMASTER", "CHALLENGER"];
const APEX = new Set(["MASTER", "GRANDMASTER", "CHALLENGER"]);

// Solo/Duo first, then Flex; nothing for unranked.
export function rankOf(ranked) {
  const queues = (ranked && Array.isArray(ranked.queues) ? ranked.queues : []).filter((q) => q && RANK_ORDER.includes(q.tier));
  const q = queues.find((x) => x.queueType === "RANKED_SOLO_5x5") || queues.find((x) => x.queueType === "RANKED_FLEX_SR");
  if (!q) return null;
  return {
    queue: q.queueType === "RANKED_SOLO_5x5" ? "solo" : "flex",
    tier: q.tier,
    division: APEX.has(q.tier) ? "" : q.division && q.division !== "NA" ? q.division : "",
    lp: typeof q.leaguePoints === "number" ? q.leaguePoints : 0,
    order: RANK_ORDER.indexOf(q.tier),
  };
}

const ROLE = { TOP: "top", JUNGLE: "jungle", MIDDLE: "mid", MID: "mid", BOTTOM: "bot", UTILITY: "support", SUPPORT: "support" };

function roleOfGame(p) {
  const tl = p.timeline || {};
  if (tl.lane === "BOTTOM" && (tl.role === "DUO_SUPPORT" || tl.role === "SUPPORT")) return "support";
  return ROLE[tl.lane] || null;
}

// One player's last games (newest first, as the client lists them).
export function playerStats(list, champId) {
  const games = (list && list.games && Array.isArray(list.games.games) ? list.games.games : [])
    .filter((g) => g && Array.isArray(g.participants) && g.participants[0] && g.participants[0].stats)
    .sort((a, b) => (b.gameCreation || 0) - (a.gameCreation || 0));
  if (!games.length) return { games: 0, wins: 0, kda: null, champ: { games: 0, wins: 0 }, role: null, streak: 0, results: [], ids: [] };
  let k = 0, d = 0, a = 0, wins = 0;
  const champ = { games: 0, wins: 0 };
  const roles = new Map();
  const results = [];
  for (const g of games) {
    const p = g.participants[0];
    const s = p.stats;
    const won = Boolean(s.win);
    results.push(won);
    if (won) wins++;
    k += s.kills || 0;
    d += s.deaths || 0;
    a += s.assists || 0;
    if (champId && p.championId === champId) {
      champ.games++;
      if (won) champ.wins++;
    }
    const r = roleOfGame(p);
    if (r) roles.set(r, (roles.get(r) || 0) + 1);
  }
  let streak = 0;
  for (const r of results) {
    if (streak === 0) streak = r ? 1 : -1;
    else if ((streak > 0) === r) streak += r ? 1 : -1;
    else break;
  }
  const role = [...roles.entries()].sort((x, y) => y[1] - x[1])[0];
  return {
    games: games.length,
    wins,
    kda: Math.round(((k + a) / Math.max(1, d)) * 100) / 100,
    champ,
    role: role && role[1] >= Math.max(3, games.length * 0.4) ? role[0] : null,
    streak,
    results,
    ids: games.map((g) => g.gameId).filter(Boolean),
  };
}

// Premade groups on one team. The client's party id wins when it has one;
// otherwise two players who were on the same team in two or more recent
// games are grouped. Returns [[puuid, ...], ...] with groups of two or more.
export function premades(players, sharedTeams = new Map()) {
  const parent = new Map(players.map((p) => [p.puuid, p.puuid]));
  const find = (x) => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x)));
  const join = (x, y) => parent.set(find(x), find(y));
  const byParty = new Map();
  for (const p of players) {
    if (p.partyId) {
      if (byParty.has(p.partyId)) join(p.puuid, byParty.get(p.partyId));
      else byParty.set(p.partyId, p.puuid);
    }
  }
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j];
      if (!a.games || !b.games) continue;
      const together = (a.games || []).filter((g) => (b.games || []).includes(g) && sharedTeams.get(`${g}:${a.puuid}`) === sharedTeams.get(`${g}:${b.puuid}`)).length;
      if (together >= 2) join(a.puuid, b.puuid);
    }
  }
  const groups = new Map();
  for (const p of players) {
    const r = find(p.puuid);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r).push(p.puuid);
  }
  return [...groups.values()].filter((g) => g.length > 1);
}

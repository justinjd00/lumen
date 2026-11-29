import { test } from "node:test";
import assert from "node:assert/strict";
import { rankOf, playerStats, premades } from "../src/insights/players.js";

const game = (id, champ, win, k, d, a, lane = "MIDDLE", role = "SOLO", at = id) => ({
  gameId: id,
  gameCreation: at,
  participants: [{ championId: champ, teamId: 100, stats: { win, kills: k, deaths: d, assists: a }, timeline: { lane, role } }],
});
const list = (games) => ({ games: { games } });

test("rank: solo first, apex tiers have no division, unranked is null", () => {
  assert.deepEqual(rankOf({ queues: [{ queueType: "RANKED_FLEX_SR", tier: "GOLD", division: "II", leaguePoints: 10 }, { queueType: "RANKED_SOLO_5x5", tier: "EMERALD", division: "IV", leaguePoints: 86 }] }), { queue: "solo", tier: "EMERALD", division: "IV", lp: 86, order: 5 });
  assert.equal(rankOf({ queues: [{ queueType: "RANKED_SOLO_5x5", tier: "MASTER", division: "I", leaguePoints: 120 }] }).division, "");
  assert.equal(rankOf({ queues: [{ queueType: "RANKED_SOLO_5x5", tier: "NONE", division: "NA" }] }), null);
  assert.equal(rankOf(null), null);
});

test("player stats: record, KDA, champion record, streak, main role", () => {
  const s = playerStats(
    list([game(5, 103, true, 10, 2, 5), game(4, 103, true, 3, 3, 3), game(3, 22, false, 1, 5, 2), game(2, 103, false, 4, 4, 4), game(1, 103, true, 6, 1, 9)]),
    103
  );
  assert.equal(s.games, 5);
  assert.equal(s.wins, 3);
  assert.equal(s.kda, Math.round(((24 + 23) / 15) * 100) / 100);
  assert.deepEqual(s.champ, { games: 4, wins: 3 });
  assert.equal(s.streak, 2);
  assert.equal(s.role, "mid");
  assert.deepEqual(s.results, [true, true, false, false, true]);
});

test("player stats: no games is an honest empty record", () => {
  const s = playerStats(null, 1);
  assert.equal(s.games, 0);
  assert.equal(s.kda, null);
});

test("premades: party id first, then two shared games on the same team", () => {
  const players = [
    { puuid: "a", partyId: 7, games: [1, 2, 3] },
    { puuid: "b", partyId: 7, games: [9] },
    { puuid: "c", partyId: 0, games: [1, 2, 4] },
    { puuid: "d", partyId: 0, games: [1, 5] },
    { puuid: "e", partyId: 0, games: [] },
  ];
  const teams = new Map([["1:a", 100], ["1:c", 100], ["2:a", 100], ["2:c", 100], ["1:d", 200]]);
  const g = premades(players, teams).map((x) => x.sort().join(""));
  assert.deepEqual(g, ["abc"]);
});

test("premades: shared games on opposite teams are not a premade", () => {
  const players = [{ puuid: "a", games: [1, 2] }, { puuid: "b", games: [1, 2] }];
  const teams = new Map([["1:a", 100], ["1:b", 200], ["2:a", 100], ["2:b", 200]]);
  assert.deepEqual(premades(players, teams), []);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { makeFixtures } from "../mock/fixtures.mjs";
import { buildRecord, findMe, isRiftQueue } from "../src/insights/record.js";

const f = makeFixtures(7);
const games = [...f.details.values()].filter((g) => f.timelines.has(g.gameId) && g.mapId === 11);

function recFor(g) {
  return buildRecord(g, f.timelines.get(g.gameId), findMe(g, f.me.puuid));
}

test("queue filter", () => {
  assert.equal(isRiftQueue(420), true);
  assert.equal(isRiftQueue(450), false);
});

test("record shape", () => {
  const g = games[0];
  const r = recFor(g);
  assert.equal(r.allies.length, 4);
  assert.equal(r.enemies.length, 5);
  const me = g.participants.find((p) => p.participantId === findMe(g, f.me.puuid));
  assert.equal(r.deaths.length, me.stats.deaths);
  assert.equal(r.champ, me.championId);
  assert.equal(r.runes.perks.length, 6);
  assert.equal(r.runes.shards.length, 3);
  assert.equal(r.min.length, f.timelines.get(g.gameId).frames.length);
});

test("attackers count killer plus assisting enemies", () => {
  for (const g of games.slice(0, 10)) {
    const tl = f.timelines.get(g.gameId);
    const myId = findMe(g, f.me.puuid);
    const evs = tl.frames.flatMap((fr) => fr.events).filter((e) => e.type === "CHAMPION_KILL" && e.victimId === myId);
    const r = recFor(g);
    evs.forEach((e, i) => assert.equal(r.deaths[i].attackers, 1 + e.assistingParticipantIds.length));
  }
});

test("role and lane opponent for bot Jinx", () => {
  const g = games.find((x) => x.participants.some((p) => p.participantId === findMe(x, f.me.puuid) && p.championId === 222));
  const r = recFor(g);
  assert.equal(r.role, "bot");
  const myId = findMe(g, f.me.puuid);
  const enemyBot = g.participants.find((p) => p.teamId !== r.side && (p.participantId - 1) % 5 === 3);
  assert.equal(r.opp.champ, enemyBot.championId);
  assert.ok(r.oppMin.length > 10);
  assert.ok(myId);
});

test("ambiguous opponent stays null (Review Focus 3)", () => {
  const g = structuredClone(games.find((x) => recFor(x).role === "bot"));
  const tl = structuredClone(f.timelines.get(g.gameId));
  const myId = findMe(g, f.me.puuid);
  const side = g.participants.find((p) => p.participantId === myId).teamId;
  const enemyMid = g.participants.find((p) => p.teamId !== side && (p.participantId - 1) % 5 === 2).participantId;
  // move the enemy mid laner into bot lane for the whole laning phase
  for (const fr of tl.frames) fr.participantFrames[String(enemyMid)].position = { x: 13000, y: 1500 };
  for (const fr of tl.frames) fr.participantFrames[String(enemyMid)].minionsKilled = fr.participantFrames[String(myId)].minionsKilled;
  const r = buildRecord(g, tl, myId);
  assert.equal(r.opp, null);
  assert.equal(r.oppMin, null);
});

test("each death carries a champion-only snapshot of the other nine", () => {
  const r = recFor(games[0]);
  const d = r.deaths[0];
  assert.equal(d.snap.length, 9);
  assert.equal(d.snap.filter((p) => p.ally).length, 4);
  for (const p of d.snap) assert.deepEqual(Object.keys(p).sort(), ["ally", "champ", "x", "y"]);
});

test("missing timeline gives null (Review Focus 2)", () => {
  assert.equal(buildRecord(games[0], null, 1), null);
  assert.equal(buildRecord(games[0], { frames: [] }, 1), null);
});

test("no player identities leak into records", () => {
  const text = JSON.stringify(games.map(recFor));
  assert.ok(!/Player\d|p-\d+-\d+|synthetic|puuid|gameName/.test(text));
});

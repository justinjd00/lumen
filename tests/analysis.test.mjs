import { test } from "node:test";
import assert from "node:assert/strict";
import { makeFixtures } from "../mock/fixtures.mjs";
import { buildRecord, findMe } from "../src/insights/record.js";
import { deathPatterns, phaseOf, bestGame, bestRuneGame, hasFullRunes, ghostDiff, matchup, streakStats, smartPick } from "../src/insights/analysis.js";

const f = makeFixtures(7);
const records = [...f.details.values()]
  .filter((g) => g.mapId === 11)
  .map((g) => buildRecord(g, f.timelines.get(g.gameId), findMe(g, f.me.puuid)))
  .filter(Boolean)
  .sort((a, b) => b.at - a.at);

test("phases", () => {
  assert.equal(phaseOf(600), "laning");
  assert.equal(phaseOf(1000), "mid");
  assert.equal(phaseOf(1600), "late");
});

test("death map finds the river habit", () => {
  const d = deathPatterns(records);
  assert.ok(d.total >= 15);
  assert.ok(d.points.length === d.total);
  assert.match(d.sentences[0], /bot-side river/);
  assert.match(d.sentences[0], /between 8 and 1[34] minutes/);
});

test("death map stays quiet below 15 deaths (Review Focus 1)", () => {
  const few = records.slice(0, 2);
  const d = deathPatterns(few);
  assert.ok(d.total < 15);
  assert.deepEqual(d.sentences, []);
  assert.deepEqual(deathPatterns([]), { total: 0, sentences: [], points: [] });
});

test("runes are only offered from a game with complete rune data", () => {
  const best = bestGame(records, 222);
  assert.ok(hasFullRunes(best));
  const broken = records.map((r) => (r.id === best.id ? { ...r, runes: { ...r.runes, perks: [r.runes.perks[0], 0, 0, 0, 0, 0] } } : r));
  const pick = bestRuneGame(broken, 222);
  assert.ok(!pick || (pick.id !== best.id && hasFullRunes(pick)));
  const noShards = records.map((r) => ({ ...r, runes: { ...r.runes, shards: [0, 0, 0] } }));
  assert.ok(hasFullRunes(bestRuneGame(noShards, 222)), "shards are not required");
  const none = records.map((r) => ({ ...r, runes: null }));
  assert.equal(bestRuneGame(none, 222), null);
});

test("best game is a win on that champion", () => {
  const b = bestGame(records, 222);
  assert.equal(b.champ, 222);
  assert.equal(b.win, true);
  assert.equal(bestGame(records, 99999), null);
  const again = bestGame(records, 222, b.id);
  assert.notEqual(again && again.id, b.id);
});

test("ghost diff", () => {
  const ghost = bestGame(records, 222);
  const other = records.find((r) => r.champ === 222 && r.id !== ghost.id);
  const g = ghostDiff(other, ghost);
  assert.ok(g.perMin.length >= 10);
  assert.equal(typeof g.headline, "string");
  const short = { ...other, min: other.min.slice(0, 9) };
  assert.equal(ghostDiff(short, ghost).headline, null);
  assert.equal(ghostDiff({ ...other, champ: 81 }, ghost), null);
});

test("matchup hides thin samples", () => {
  const m = matchup(records, 222, [22, 51, 81, 145, 21]);
  assert.ok(m.mine.games >= 10);
  for (const v of m.vs) assert.ok(v.games >= 3);
  const none = matchup([], 222, [22]);
  assert.deepEqual(none, { mine: { games: 0, wins: 0 }, vs: [] });
});

test("streak stats", () => {
  assert.deepEqual(streakStats([]), { situations: 0, nextWins: 0 });
  const s = streakStats(records);
  assert.ok(s.situations >= 0 && s.nextWins <= s.situations);
  // hand-made session: L, L, W  -> one situation, one win
  const base = 1_000_000_000_000;
  const mk = (i, win) => ({ at: base + i * 40 * 60e3, dur: 1800, win });
  assert.deepEqual(streakStats([mk(2, true), mk(1, false), mk(0, false)]), { situations: 1, nextWins: 1 });
  // a 5 hour gap breaks the session
  assert.deepEqual(streakStats([{ at: base + 6 * 3600e3, dur: 1800, win: true }, mk(1, false), mk(0, false)]), { situations: 0, nextWins: 0 });
});

test("smart pick", () => {
  const facts = new Map([
    [222, { damage: "kPhysical", durability: 1 }],
    [103, { damage: "kMagic", durability: 1 }],
    [81, { damage: "kPhysical", durability: 1 }],
    [51, { damage: "kPhysical", durability: 1 }],
    [266, { damage: "kPhysical", durability: 3 }],
    [64, { damage: "kPhysical", durability: 2 }],
  ]);
  const picks = smartPick(records, { allies: [266, 64], enemies: [], role: null }, facts);
  assert.ok(picks.length >= 1 && picks.length <= 3);
  const ahri = picks.find((p) => p.champ === 103);
  assert.ok(ahri, "a magic champion is offered when the team has none");
  assert.ok(ahri.reasons.some((r) => /no magic damage/.test(r)));
  // smoothing: a single lucky win never beats a strong record
  const mk = (champ, win, i) => ({ champ, win, at: i, enemies: [], role: "bot" });
  const lucky = [mk(1, true, 1)];
  const solid = Array.from({ length: 12 }, (_, i) => mk(2, i < 9, i + 2));
  const r2 = smartPick([...lucky, ...solid], { allies: [], enemies: [], role: null }, new Map());
  assert.deepEqual(r2.map((p) => p.champ), [2]);
});

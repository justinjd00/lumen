// Insight functions over GameRecords. Pure: no DOM, no network, so every
// claim Lumen makes can be unit-tested. Thresholds keep thin samples quiet.

import { t } from "../i18n.js";
import { zoneOf, zoneLabel, zoneIn, toMap } from "./rift.js";

export const MIN_DEATHS = 15;
export const MIN_MATCHUP = 3;
export const MIN_STREAK = 10;
export const MIN_POOL = 3;
const SESSION_GAP_MS = 45 * 60e3;

export function phaseOf(t) {
  if (t < 840) return "laning";
  if (t <= 1500) return "mid";
  return "late";
}

function shareWord(s) {
  if (s >= 0.6) return t("Most");
  if (s >= 0.45) return t("Almost half");
  if (s >= 0.38) return t("Two in five");
  if (s >= 0.3) return t("About a third");
  return "A quarter";
}

function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const i = (sorted.length - 1) * q;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

function minuteSpan(times) {
  const m = times.map((t) => t / 60).sort((a, b) => a - b);
  const a = Math.floor(quantile(m, 0.1));
  const b = Math.ceil(quantile(m, 0.9));
  return a === b ? t("around minute {a}", { a }) : t("between {a} and {b} minutes", { a, b });
}

export function deathPatterns(records, { champ } = {}) {
  const recs = champ ? records.filter((r) => r.champ === champ) : records;
  const deaths = recs.flatMap((r) => r.deaths.map((d) => ({ ...d, side: r.side })));
  const points = deaths.map((d) => ({ ...toMap(d.x, d.y), w: 1 }));
  const total = deaths.length;
  if (total < MIN_DEATHS) return { total, sentences: [], points };

  const sentences = [];
  const groups = new Map();
  for (const d of deaths) {
    const key = `${zoneLabel(zoneOf(d.x, d.y), d.side)}|${phaseOf(d.t)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(d);
  }
  const [topKey, top] = [...groups.entries()].sort((a, b) => b[1].length - a[1].length)[0];
  const topShare = top.length / total;
  if (topShare >= 0.25) {
    const where = zoneIn(zoneOf(top[0].x, top[0].y), top[0].side);
    const many = top.filter((d) => d.attackers >= 2).length / top.length >= 0.5;
    sentences.push(
      t("{share} of your deaths happen {where} {when}{many}.", { share: shareWord(topShare), where, when: minuteSpan(top.map((d) => d.t)), many: many ? t(", usually against two or more") : "" })
    );
  }
  const multi = deaths.filter((d) => d.attackers >= 2).length / total;
  if (multi >= 0.4) sentences.push(t("In {n} of every 10 deaths you faced two or more enemies.", { n: Math.round(multi * 10) }));
  const alone = deaths.filter((d) => !d.allyNear).length / total;
  if (alone >= 0.6) sentences.push(t("Most of the time no teammate was close enough to help."));
  else {
    const phases = { laning: 0, mid: 0, late: 0 };
    deaths.forEach((d) => phases[phaseOf(d.t)]++);
    const [p, n] = Object.entries(phases).sort((a, b) => b[1] - a[1])[0];
    if (n / total >= 0.5) {
      const span = t({ laning: "in the laning phase, before minute 14", mid: "between minutes 14 and 25", late: "after minute 25" }[p]);
      sentences.push(t("Over half of your deaths come {span}.", { span }));
    }
  }
  return { total, sentences: sentences.slice(0, 3), points };
}

const kdaScore = (r) => (r.kda[0] + r.kda[2]) / Math.max(1, r.kda[1]);
const goldAt = (r, m) => (r.min[m] ? r.min[m].g : -Infinity);

export function bestGame(records, champ, excludeId) {
  const wins = records.filter((r) => r.champ === champ && r.win && r.id !== excludeId);
  if (!wins.length) return null;
  return wins.sort((a, b) => goldAt(b, 15) - goldAt(a, 15) || kdaScore(b) - kdaScore(a))[0];
}

// A record whose rune data is complete enough to rebuild the page.
// Match history stopped carrying stat shards, so a page needs the two trees
// and the six runes; shards are filled in when the page is written.
export const hasFullRunes = (r) => Boolean(r && r.runes && r.runes.primary && r.runes.sub && r.runes.perks && r.runes.perks.length === 6 && r.runes.perks.every(Boolean));

// The best game that can actually hand over its runes.
export function bestRuneGame(records, champ) {
  return bestGame(records.filter(hasFullRunes), champ);
}

const clock = (m) => `${m}:00`;

export function ghostDiff(rec, ghost) {
  if (!rec || !ghost || rec.champ !== ghost.champ) return null;
  const n = Math.min(rec.min.length, ghost.min.length);
  const perMin = [];
  for (let m = 0; m < n; m++) perMin.push({ m, cs: rec.min[m].cs - ghost.min[m].cs, g: rec.min[m].g - ghost.min[m].g });
  if (rec.min.length < 11 || ghost.min.length < 11) return { perMin, headline: null };
  const early = perMin.filter((p) => p.m >= 3 && p.m <= 15);
  const worst = early.reduce((a, b) => (Math.abs(b.cs) > Math.abs(a.cs) ? b : a), early[0]);
  let headline;
  if (!worst || Math.abs(worst.cs) < 5) headline = t("You kept pace with your best game for the first 15 minutes.");
  else if (worst.cs < 0) headline = t("At {clock} you were {n} CS behind your best game.", { clock: clock(worst.m), n: -worst.cs });
  else headline = t("At {clock} you were {n} CS ahead of your best game.", { clock: clock(worst.m), n: worst.cs });
  return { perMin, headline };
}

export function matchup(records, champ, enemyChamps) {
  const mineRecs = records.filter((r) => r.champ === champ);
  const mine = { games: mineRecs.length, wins: mineRecs.filter((r) => r.win).length };
  const vs = [];
  for (const e of enemyChamps || []) {
    if (!e) continue;
    let scope = "champ";
    let games = mineRecs.filter((r) => r.enemies.includes(e));
    if (games.length < MIN_MATCHUP) {
      scope = "any";
      games = records.filter((r) => r.enemies.includes(e));
    }
    if (games.length < MIN_MATCHUP) continue;
    const killedByDeaths = games.flatMap((r) => r.deaths.filter((d) => d.killer === e));
    vs.push({
      champ: e,
      scope,
      games: games.length,
      wins: games.filter((r) => r.win).length,
      killedBy: killedByDeaths.length,
      earlyShare: killedByDeaths.length ? killedByDeaths.filter((d) => d.t < 600).length / killedByDeaths.length : 0,
    });
  }
  return { mine, vs };
}

export function sessions(records) {
  const asc = [...records].sort((a, b) => a.at - b.at);
  const out = [];
  let cur = [];
  for (const r of asc) {
    const prev = cur[cur.length - 1];
    if (prev && r.at - (prev.at + prev.dur * 1000) > SESSION_GAP_MS) {
      out.push(cur);
      cur = [];
    }
    cur.push(r);
  }
  if (cur.length) out.push(cur);
  return out;
}

export function streakStats(records, losses = 2) {
  let situations = 0;
  let nextWins = 0;
  for (const s of sessions(records)) {
    for (let i = losses; i < s.length; i++) {
      if (s.slice(i - losses, i).every((r) => !r.win)) {
        situations++;
        if (s[i].win) nextWins++;
      }
    }
  }
  return { situations, nextWins };
}

const POSITION = { top: "top", jungle: "jungle", middle: "mid", bottom: "bot", utility: "support" };
export const roleFromPosition = (p) => POSITION[(p || "").toLowerCase()] || null;

export function smartPick(records, ctx, facts) {
  const taken = new Set([...(ctx.allies || []), ...(ctx.enemies || []), ...(ctx.taken || [])]);
  const pool = new Map();
  for (const r of records) {
    if (!pool.has(r.champ)) pool.set(r.champ, { games: 0, wins: 0, roles: {} });
    const p = pool.get(r.champ);
    p.games++;
    if (r.win) p.wins++;
    if (r.role) p.roles[r.role] = (p.roles[r.role] || 0) + 1;
  }
  const allyFacts = (ctx.allies || []).map((c) => facts.get(c)).filter(Boolean);
  const teamKnown = allyFacts.length >= 2;
  const hasMagic = allyFacts.some((f) => f.damage === "kMagic" || f.damage === "kMixed");
  const hasPhys = allyFacts.some((f) => f.damage === "kPhysical" || f.damage === "kMixed");
  const hasFront = allyFacts.some((f) => f.durability >= 3);

  let cands = [...pool.entries()].filter(([c, p]) => p.games >= MIN_POOL && !taken.has(c));
  if (ctx.role) {
    const inRole = cands.filter(([, p]) => {
      const main = Object.entries(p.roles).sort((a, b) => b[1] - a[1])[0];
      return main && main[0] === ctx.role;
    });
    if (inRole.length) cands = inRole;
  }

  const out = cands.map(([champ, p]) => {
    let score = (p.wins + 2) / (p.games + 4);
    const reasons = [t(p.wins === 1 ? "{w} win in {g} games." : "{w} wins in {g} games.", { w: p.wins, g: p.games })];
    let vsDelta = 0;
    for (const e of ctx.enemies || []) {
      const g = records.filter((r) => r.champ === champ && r.enemies.includes(e));
      if (g.length < MIN_MATCHUP) continue;
      const w = g.filter((r) => r.win).length;
      vsDelta += w - (g.length - w);
      if (w / g.length >= 0.6) reasons.push(t("You won {w} of {g} against {enemy}.", { w, g: g.length, enemy: `{champ:${e}}` })); // UI swaps in the name
    }
    score += Math.max(-0.15, Math.min(0.15, 0.05 * vsDelta));
    const f = facts.get(champ);
    if (f && teamKnown) {
      if (f.damage === "kMagic" && !hasMagic) {
        score += 0.08;
        reasons.push(t("Your team has no magic damage yet."));
      } else if (f.damage === "kPhysical" && !hasPhys) {
        score += 0.08;
        reasons.push(t("Your team has no physical damage yet."));
      }
      if (f.durability >= 3 && !hasFront) {
        score += 0.05;
        reasons.push(t("Your team has no frontline yet."));
      }
    }
    return { champ, score, reasons, w: p.wins, g: p.games };
  });
  return out.sort((a, b) => b.score - a.score).slice(0, 3);
}

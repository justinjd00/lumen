// Turns one game from the client (full game + timeline) into a compact
// GameRecord. Records hold champions only: no names, ids or ranks of other
// players ever leave this function.

import { zoneOf, dist } from "./rift.js";

export const RIFT_QUEUES = new Set([400, 420, 430, 440, 480, 490]);
export const isRiftQueue = (q) => RIFT_QUEUES.has(q);

export function findMe(game, puuid) {
  const ids = game && game.participantIdentities;
  if (!Array.isArray(ids)) return null;
  const hit = ids.find((p) => p.player && p.player.puuid === puuid);
  return hit ? hit.participantId : null;
}

function frameFor(frames, pid, i) {
  const f = frames[i];
  return f && f.participantFrames ? f.participantFrames[String(pid)] : null;
}

// Role from where someone actually was during the laning phase. The legacy
// lane/role fields on the game are unreliable and ignored.
export function deriveRole(frames, pid) {
  const last = Math.min(10, frames.length - 1);
  if (last < 3) return null;
  const counts = { top: 0, mid: 0, bot: 0, jungle: 0 };
  for (let m = 2; m <= last; m++) {
    const pf = frameFor(frames, pid, m);
    if (!pf || !pf.position) continue;
    const z = zoneOf(pf.position.x, pf.position.y);
    if (z.area in counts) counts[z.area]++;
  }
  const at = frameFor(frames, pid, last) || {};
  if ((at.jungleMinionsKilled || 0) >= 20) return "jungle";
  const lane = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (!lane || lane[1] === 0) return null;
  if (lane[0] === "jungle") return "jungle";
  if (lane[0] === "bot") return (at.minionsKilled || 0) < 30 ? "support" : "bot";
  return lane[0];
}

const patchOf = (v) => (typeof v === "string" ? v.split(".").slice(0, 2).join(".") : "");

export function buildRecord(game, timeline, myId) {
  if (!game || !myId || !timeline || !Array.isArray(timeline.frames) || timeline.frames.length < 2) return null;
  const parts = game.participants || [];
  const me = parts.find((p) => p.participantId === myId);
  if (!me) return null;
  const frames = timeline.frames;
  const side = me.teamId;
  const s = me.stats || {};

  const roles = new Map(parts.map((p) => [p.participantId, deriveRole(frames, p.participantId)]));
  const role = roles.get(myId) || null;
  const rivals = role ? parts.filter((p) => p.teamId !== side && roles.get(p.participantId) === role) : [];
  const opp = rivals.length === 1 ? rivals[0] : null;

  const min = frames.map((_, i) => {
    const pf = frameFor(frames, myId, i) || {};
    const pos = pf.position || { x: 0, y: 0 };
    return { x: pos.x, y: pos.y, g: pf.totalGold || 0, cs: (pf.minionsKilled || 0) + (pf.jungleMinionsKilled || 0), lv: pf.level || 1 };
  });
  const oppMin = opp
    ? frames.map((_, i) => {
        const pf = frameFor(frames, opp.participantId, i) || {};
        return { g: pf.totalGold || 0, cs: (pf.minionsKilled || 0) + (pf.jungleMinionsKilled || 0), lv: pf.level || 1 };
      })
    : null;

  const allyIds = parts.filter((p) => p.teamId === side && p.participantId !== myId).map((p) => p.participantId);
  const champOf = new Map(parts.map((p) => [p.participantId, p.championId]));
  const deaths = [];
  const kills = [];
  for (const f of frames) {
    for (const e of f.events || []) {
      if (e.type !== "CHAMPION_KILL" || !e.position) continue;
      const tsec = Math.round((e.timestamp || 0) / 1000);
      if (e.victimId === myId) {
        const near = Math.min(frames.length - 1, Math.round(tsec / 60));
        const allyNear = allyIds.some((id) => {
          const pf = frameFor(frames, id, near);
          return pf && pf.position && dist(pf.position, e.position) < 2000;
        });
        const assisting = (e.assistingParticipantIds || []).filter((id) => {
          const p = parts.find((q) => q.participantId === id);
          return p && p.teamId !== side;
        });
        // Where the other nine were at the nearest minute frame (champions only).
        const snap = parts
          .filter((p) => p.participantId !== myId)
          .map((p) => {
            const pf = frameFor(frames, p.participantId, near);
            return pf && pf.position ? { champ: p.championId, ally: p.teamId === side, x: pf.position.x, y: pf.position.y } : null;
          })
          .filter(Boolean);
        deaths.push({ t: tsec, x: e.position.x, y: e.position.y, killer: champOf.get(e.killerId) || 0, attackers: 1 + assisting.length, allyNear, snap });
      } else if (e.killerId === myId) {
        kills.push({ t: tsec, x: e.position.x, y: e.position.y });
      }
    }
  }

  return {
    id: game.gameId,
    at: game.gameCreation || 0,
    dur: game.gameDuration || 0,
    queue: game.queueId,
    patch: patchOf(game.gameVersion),
    win: Boolean(s.win),
    side,
    champ: me.championId,
    role,
    kda: [s.kills || 0, s.deaths || 0, s.assists || 0],
    runes: {
      primary: s.perkPrimaryStyle || 0,
      sub: s.perkSubStyle || 0,
      perks: [s.perk0, s.perk1, s.perk2, s.perk3, s.perk4, s.perk5].map((v) => v || 0),
      shards: [s.statPerk0, s.statPerk1, s.statPerk2].map((v) => v || 0),
    },
    items: [s.item0, s.item1, s.item2, s.item3, s.item4, s.item5, s.item6].map((v) => v || 0),
    opp: opp ? { champ: opp.championId } : null,
    min,
    oppMin,
    deaths,
    kills,
    allies: allyIds.map((id) => champOf.get(id)),
    enemies: parts.filter((p) => p.teamId !== side).map((p) => p.championId),
  };
}

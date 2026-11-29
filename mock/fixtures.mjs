// Synthetic but realistic match history in the exact shapes the League
// Client returns. SYNTHETIC: every player, game and number here is invented.
// The local player mostly plays bot lane Jinx and has a habit of dying in the
// bot-side river between minutes 8 and 14, so the Death Map has something real
// to find.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const POOLS = {
  top: [266, 122, 86, 24, 875, 92, 58],
  jungle: [64, 107, 254, 121, 11, 79],
  mid: [103, 157, 238, 99, 134, 4],
  bot: [222, 51, 81, 21, 145, 22],
  support: [412, 117, 89, 53, 350, 25],
};
const ROLES = ["top", "jungle", "mid", "bot", "support"];
const LANE_POINT = { top: [2000, 12600], mid: [7400, 7400], bot: [12600, 2000] };
const MY_CHAMPS = [[222, "bot", 0.5], [81, "bot", 0.2], [51, "bot", 0.15], [103, "mid", 0.15]];
const RUNES = {
  222: { primary: 8000, sub: 8300, perks: [8008, 9111, 9104, 8014, 8345, 8347], shards: [5005, 5008, 5001] },
  81: { primary: 8300, sub: 8000, perks: [8351, 8306, 8345, 8347, 9111, 8014], shards: [5005, 5008, 5001] },
  51: { primary: 8000, sub: 8200, perks: [8021, 9111, 9104, 8014, 8226, 8236], shards: [5005, 5008, 5001] },
  103: { primary: 8100, sub: 8200, perks: [8112, 8139, 8138, 8135, 8226, 8210], shards: [5008, 5008, 5001] },
};

export function makeFixtures(seed = 7, { games = 60, now = Date.now() } = {}) {
  const r = mulberry32(seed);
  const rand = (a, b) => a + r() * (b - a);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const jitter = (v, s) => Math.round(v + (r() - 0.5) * 2 * s);
  const clamp = (v) => Math.max(200, Math.min(14600, v));
  const me = { puuid: "me-0000-synthetic", gameName: "You", tagLine: "EUW" };

  const details = new Map();
  const timelines = new Map();
  const listGames = [];
  let t = now - 2 * 3600e3;
  let gameId = 7000000000;
  let sessionLeft = 0;

  for (let i = 0; i < games + 3; i++) {
    if (sessionLeft <= 0) {
      t -= rand(14, 40) * 3600e3;
      sessionLeft = 2 + Math.floor(r() * 4);
    } else t -= rand(35, 55) * 60e3;
    sessionLeft--;
    const isAram = i % 21 === 20; // a few ARAM games that must be filtered out
    const id = gameId--;
    const dur = Math.round(rand(19, 36) * 60);
    const mySide = r() < 0.5 ? 100 : 200;
    const roll = r();
    let acc = 0;
    const [myChamp, myRole] = MY_CHAMPS.find(([, , w]) => (acc += w) >= roll) || MY_CHAMPS[0];
    const win = r() < 0.52;

    const participants = [];
    const identities = [];
    let myPid = 0;
    for (const team of [100, 200]) {
      ROLES.forEach((role, ri) => {
        const pid = (team === 100 ? 0 : 5) + ri + 1;
        const isMe = team === mySide && role === myRole;
        if (isMe) myPid = pid;
        const champ = isMe ? myChamp : pick(POOLS[role].filter((c) => c !== myChamp));
        const teamWin = team === mySide ? win : !win;
        const deaths = isMe ? Math.round(rand(2, win ? 6 : 9)) : Math.round(rand(1, 8));
        const runes = RUNES[champ] || RUNES[222];
        participants.push({
          participantId: pid,
          teamId: team,
          championId: champ,
          spell1Id: 4,
          spell2Id: role === "jungle" ? 11 : 7,
          stats: {
            participantId: pid,
            win: teamWin,
            kills: Math.round(rand(1, teamWin ? 11 : 6)),
            deaths,
            assists: Math.round(rand(2, 12)),
            totalMinionsKilled: role === "support" || role === "jungle" ? Math.round(rand(20, 50)) : Math.round(rand(150, 260)),
            neutralMinionsKilled: role === "jungle" ? Math.round(rand(120, 190)) : Math.round(rand(0, 12)),
            goldEarned: Math.round(rand(8000, 15000)),
            champLevel: Math.round(rand(13, 18)),
            visionScore: Math.round(rand(10, 60)),
            perkPrimaryStyle: runes.primary,
            perkSubStyle: runes.sub,
            perk0: runes.perks[0], perk1: runes.perks[1], perk2: runes.perks[2],
            perk3: runes.perks[3], perk4: runes.perks[4], perk5: runes.perks[5],
            statPerk0: runes.shards[0], statPerk1: runes.shards[1], statPerk2: runes.shards[2],
            item0: 3031, item1: 3006, item2: 3094, item3: 3036, item4: 0, item5: 0, item6: 3363,
          },
          timeline: { participantId: pid, role: "NONE", lane: "NONE" }, // legacy fields, unreliable on purpose
          _role: role,
        });
        identities.push({
          participantId: pid,
          player: isMe ? { ...me, summonerName: "You" } : { puuid: `p-${id}-${pid}`, gameName: `Player${pid}`, tagLine: "EUW", summonerName: `Player${pid}` },
        });
      });
    }

    const game = {
      gameId: id,
      platformId: "EUW1",
      gameCreation: Math.round(t),
      gameCreationDate: new Date(t).toISOString(),
      gameDuration: dur,
      queueId: isAram ? 450 : pick([420, 420, 420, 440, 400, 490]),
      mapId: isAram ? 12 : 11,
      gameMode: isAram ? "ARAM" : "CLASSIC",
      gameVersion: "26.23.712.4401",
      participants: participants.map(({ _role, ...p }) => p),
      participantIdentities: identities,
      teams: [{ teamId: 100, win: (mySide === 100) === win ? "Win" : "Fail" }, { teamId: 200, win: (mySide === 200) === win ? "Win" : "Fail" }],
    };
    details.set(id, game);
    listGames.push({
      ...game,
      participants: game.participants.filter((p) => p.participantId === myPid),
      participantIdentities: identities.filter((p) => p.participantId === myPid),
    });

    // Two games without a timeline (remakes or expired data).
    if (isAram || i === 9 || i === 31) continue;

    const minutes = Math.floor(dur / 60);
    const frames = [];
    const meP = participants.find((p) => p.participantId === myPid);
    const myDeaths = Array.from({ length: meP.stats.deaths }, () => {
      const riverHabit = r() < 0.45;
      const tsec = riverHabit ? Math.round(rand(8 * 60, 14 * 60)) : Math.round(rand(3 * 60, dur - 30));
      return { tsec, riverHabit };
    }).sort((a, b) => a.tsec - b.tsec);

    const posFor = (p, m) => {
      const role = p._role;
      const side = p.teamId;
      if (m === 0) return side === 100 ? [400, 460] : [14340, 14390];
      if (m <= 14 && role !== "jungle") {
        const base = LANE_POINT[role === "support" ? "bot" : role];
        const push = (side === 100 ? -1 : 1) * rand(0, 900);
        return [clamp(jitter(base[0] + push, 700)), clamp(jitter(base[1] + push, 700))];
      }
      if (role === "jungle" && m <= 14) {
        return side === 100 ? [clamp(jitter(4200, 1800)), clamp(jitter(5200, 1800))] : [clamp(jitter(10600, 1800)), clamp(jitter(9800, 1800))];
      }
      const spots = [[7400, 7400], [9800, 4400], [4400, 10200], [11800, 7400], [3200, 7600]];
      const s = pick(spots);
      return [clamp(jitter(s[0], 1300)), clamp(jitter(s[1], 1300))];
    };

    const gold = {};
    const cs = {};
    for (let m = 0; m <= minutes; m++) {
      const participantFrames = {};
      for (const p of participants) {
        const pid = p.participantId;
        const role = p._role;
        const teamWin = p.teamId === mySide ? win : !win;
        gold[pid] = m === 0 ? 500 : gold[pid] + Math.round(rand(300, 420) + (teamWin ? 40 : 0));
        const csRate = role === "support" ? 1.1 : role === "jungle" ? 0.6 : rand(6.2, 8.4) - (pid === myPid ? 0.3 : 0);
        cs[pid] = m < 2 ? 0 : (cs[pid] || 0) + Math.round(csRate);
        const [x, y] = posFor(p, m);
        participantFrames[String(pid)] = {
          participantId: pid,
          position: { x, y },
          currentGold: Math.round(rand(0, 900)),
          totalGold: gold[pid],
          level: Math.min(18, 1 + Math.floor(m / 1.7)),
          xp: m * 420,
          minionsKilled: cs[pid],
          jungleMinionsKilled: role === "jungle" && m >= 2 ? Math.round((m - 1) * 4.6) : 0,
        };
      }
      const events = [];
      for (const d of myDeaths) {
        if (Math.floor(d.tsec / 60) !== m) continue;
        const enemies = participants.filter((p) => p.teamId !== mySide);
        const killer = d.riverHabit ? enemies[1] : pick(enemies);
        const extra = d.riverHabit ? 1 + Math.floor(r() * 2) : Math.floor(r() * 2);
        const assisting = enemies.filter((p) => p !== killer).slice(0, extra).map((p) => p.participantId);
        const pos = d.riverHabit ? { x: jitter(9500, 650), y: jitter(5300, 650) } : (() => { const [x, y] = posFor(meP, m); return { x, y }; })();
        events.push({ type: "CHAMPION_KILL", timestamp: d.tsec * 1000, killerId: killer.participantId, victimId: myPid, assistingParticipantIds: assisting, position: pos });
      }
      for (let k = 0; k < (m > 3 && r() < 0.35 ? 1 : 0); k++) {
        const enemy = pick(participants.filter((p) => p.teamId !== mySide));
        const [x, y] = posFor(meP, m);
        events.push({ type: "CHAMPION_KILL", timestamp: (m * 60 + Math.round(rand(0, 59))) * 1000, killerId: myPid, victimId: enemy.participantId, assistingParticipantIds: [], position: { x, y } });
      }
      frames.push({ timestamp: m * 60000, participantFrames, events });
    }
    timelines.set(id, { frames });
  }

  const list = {
    platformId: "EUW1",
    accountId: 1,
    games: { gameIndexBegin: 0, gameIndexEnd: listGames.length - 1, gameCount: listGames.length, games: listGames },
  };
  return { me, list, details, timelines };
}

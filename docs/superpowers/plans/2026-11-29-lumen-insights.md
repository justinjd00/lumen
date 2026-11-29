# Lumen Insights Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the five Insights features (Film Room with Death Map, Ghost Run, Matchup Memory, Smart Pick, Tilt Guard) on one local match-history engine inside the existing Lumen plugin.

**Architecture:** Pure analysis modules (no DOM, no fetch) under `src/insights/` turn LCU match data into compact `GameRecord`s and insights; they are unit-tested with `node --test`. A sync module fetches and caches records in DataStore. UI modules render into the existing Vault and champ select stage. The mock client gets a seeded synthetic fixture generator.

**Tech Stack:** Plain ES modules, esbuild bundle, `node:test`, Playwright for screenshots and interaction checks.

**Spec:** `docs/superpowers/specs/2026-11-29-lumen-insights-design.md`

Decisions taken for the spec's open questions: Tilt Guard cancels only in a solo lobby, with "Queue anyway"; Film Room opens from a prompt after the game (auto-open setting, default off); fixtures are synthetic and labelled so.

## Global Constraints

- Summoner's Rift only. Queue ids: 400 (normal draft), 420 (ranked solo), 430 (blind), 440 (ranked flex), 480 (swiftplay), 490 (quickplay).
- History window setting: 25, 50 (default) or 100 games.
- Never store raw timelines; only `GameRecord`s, key `lumen.history.v1`.
- Champions only, never player names, ranks or ids of other players in any record or UI.
- Nothing auto-locks, auto-accepts or auto-dodges. Hover and rune writes happen only on click.
- No match-history network calls during champ select or in game (gameflow phase `ChampSelect`, `GameStart`, `InProgress`, `Reconnect`).
- Thresholds: Death Map 15 deaths; matchup line 3 games; streak statistic 10 situations; Smart Pick candidate 3 games.
- Copy: no dashes as sentence punctuation; samples in words ("in 6 games").
- Visual: existing Lumen tokens in `src/styles.css`; sharp corners; accent = skin light.

## Review Focus

1. Fewer games than any threshold (new account, first sync): every surface shows an honest empty state instead of zeros or NaN.
2. A game without a timeline (remake, very old game, 404): skipped, never breaks sync or Film Room.
3. Lane opponent unknown (swaps, roams, jungle): lane comparisons hidden, not guessed.
4. Rune pages full and no Lumen page: nothing is changed, the user is told why.
5. Party lobby during Tilt Guard cooldown: queue never cancelled, toast only.

Each is pinned by a test in the task that owns it (marked "Review Focus").

---

## File Structure

| File | Responsibility |
|---|---|
| `src/insights/rift.js` | Map math: zone of a point, game to image coordinates, distance |
| `src/insights/record.js` | `buildRecord(game, timeline, myParticipantId)` and role/opponent derivation |
| `src/insights/analysis.js` | Death patterns, best game, ghost diff, matchup stats, streak stats, smart pick scoring |
| `src/insights/history.js` | Sync from LCU, DataStore cache, `onHistory` subscription |
| `src/insights/filmroom.js` | Film Room view inside the Vault |
| `src/insights/cscards.js` | Matchup Memory and Smart Pick cards in champ select, rune write, hover |
| `src/insights/tiltguard.js` | Queue observer, cooldown, notice |
| `src/insights/postgame.js` | End-of-game prompt |
| `tests/*.test.mjs` | Unit tests for pure modules |
| `mock/fixtures.mjs` | Seeded synthetic match history and timelines |

---

### Task 1: Rift geometry and fixtures

**Files:** Create `src/insights/rift.js`, `mock/fixtures.mjs`, `tests/rift.test.mjs`; modify `package.json` (script `test: node --test tests/`).

**Interfaces:**
- Produces: `zoneOf(x, y) -> { area: "base"|"top"|"mid"|"bot"|"river"|"jungle", side: "top"|"bot"|null, half: 100|200|null }`; `toMap(x, y) -> { u, v }` in 0..1 image fractions of `map11.png`; `dist(a, b) -> number`; constants `RIFT_MAX = 14870`.
- Produces: `makeFixtures(seed, { games: 60 }) -> { me: { puuid }, list, details: Map<gameId, game>, timelines: Map<gameId, timeline> }` in exact LCU shapes (`list = { games: { games: [...] } }`, list games contain only the local participant).

- [ ] **Step 1: Tests** `zoneOf(500,500)` is base/half 100; `zoneOf(14300,14300)` base/half 200; `zoneOf(1200,9000)` area top; `zoneOf(9000,1200)` area bot; `zoneOf(7400,7400)` mid; `zoneOf(9500,5300)` river side bot; `zoneOf(4400,9800)` river side top; `zoneOf(3500,7600)` jungle half 100. `toMap(394,461)` ≈ `{u:0.107, v:0.948}` within 0.01; `toMap(14340,14390)` ≈ `{u:0.891, v:0.107}`.
- [ ] **Step 2:** Run `npm test`, expect failures.
- [ ] **Step 3: Implement.** Normalise `u=x/14870, w=y/14980`. Order: base (`u<0.24&&w<0.24` half 100; `u>0.76&&w>0.76` half 200); top lane (`u<0.14&&w>0.26` or `w>0.86&&u<0.74`); bot lane (`w<0.14&&u>0.26` or `u>0.86&&w<0.74`); mid (`|u-w|<0.075`); river (`|u+w-1|<0.075`, side top when `u<w` else bot); otherwise jungle, side top when `w>u`, half 100 when `u+w<1`. `toMap`: `u = 0.0849 + 5.622e-5*x`, `v = 0.9758 - 6.038e-5*y` (calibrated on the two fountains, recheck on a live client).
- [ ] **Step 4:** Fixtures: mulberry32 seeded RNG; local player mostly bot lane Jinx (others: Ezreal, Caitlyn, Ahri mid); per-minute positions along the lane with noise, rotations later; deaths weighted to bot-side river minutes 8 to 14 with 2 to 3 attackers in about 40% of games; win rate near 52%; two games without timeline (timeline 404).
- [ ] **Step 5:** `npm test` passes. Commit "insights: rift geometry and fixtures".

### Task 2: GameRecord

**Files:** Create `src/insights/record.js`, `tests/record.test.mjs`.

**Interfaces:**
- Consumes: `zoneOf`, `dist` from Task 1.
- Produces: `buildRecord(game, timeline, myParticipantId) -> GameRecord | null`, `isRiftQueue(queueId) -> boolean`, `findMe(game, puuid) -> participantId | null`.
- `GameRecord = { id, at, dur, queue, patch, win, side, champ, role, kda:[k,d,a], runes:{ primary, sub, perks:[6], shards:[3] }, items:[7], opp:{ champ } | null, min:[{ x, y, g, cs, lv }], oppMin:[{ g, cs, lv }] | null, deaths:[{ t, x, y, killer, attackers, allyNear }], kills:[{ t, x, y }], allies:[champ], enemies:[champ] }`; `t` in seconds, `role` one of `top|jungle|mid|bot|support|null`.

- [ ] **Step 1: Tests** with a fixture game: record has 10 champions split 5/5; `deaths.length` equals stats deaths; each death has `attackers = 1 + assisting enemies`; role of the fixture Jinx is `bot`; opponent is the enemy bot; a game whose two enemies both qualify as bot gives `opp: null` (Review Focus 3); `buildRecord(game, null, id)` returns `null` (Review Focus 2); no string field contains a puuid or summoner name.
- [ ] **Step 2:** Run, fail.
- [ ] **Step 3: Implement.** Role: count `zoneOf` areas for my positions at minutes 2 to 10; jungle when jungle CS at minute 10 ≥ 20 or jungle area majority; else majority lane area; bot vs support by lane CS at minute 10 (< 30 is support). Opponent: enemies with the same derived role; exactly one, else null. `allyNear`: nearest frame to the death time, any ally (not me) within 2000 units.
- [ ] **Step 4:** Pass. Commit "insights: game records".

### Task 3: Analysis

**Files:** Create `src/insights/analysis.js`, `tests/analysis.test.mjs`.

**Interfaces:**
- Produces:
  - `deathPatterns(records, { champ? }) -> { total, sentences: string[], points: [{ u, v, w }] }` (sentences empty when `total < 15`);
  - `phaseOf(t) -> "laning"|"mid"|"late"` (before 840 s, 840 to 1500, after);
  - `bestGame(records, champ, excludeId?) -> GameRecord | null` (win with highest gold at minute 15, fallback best KDA among wins);
  - `ghostDiff(rec, ghost) -> { perMin: [{ m, cs, g }], headline: string | null }` (null when either game is shorter than 10 minutes or champions differ);
  - `matchup(records, champ, enemyChamps) -> { mine: { games, wins }, vs: [{ champ, games, wins, killedBy, earlyShare }] }` (`vs` only for ≥ 3 games);
  - `streakStats(records) -> { situations, nextWins }` for "after two losses in a row in one session" (session gap 45 min);
  - `smartPick(records, ctx, facts) -> [{ champ, score, reasons: string[] }]` up to 3, `ctx = { allies:[champ], enemies:[champ], role, pool }`, `facts = Map<champ, { damage: "kPhysical"|"kMagic"|"kMixed", durability: 1..3 }>`.
- [ ] **Step 1: Tests.** With fixtures: `deathPatterns` total ≥ 15 and first sentence mentions "bot-side river" and "8 and 14"; with 5 records sentences is empty (Review Focus 1); `bestGame` returns a win on that champion; `ghostDiff` on a 9-minute game returns `headline: null`; `matchup` hides enemies with 2 games; `streakStats([])` is `{situations:0,nextWins:0}`; `smartPick` with all-physical allies gives a magic champion the reason containing "no magic damage"; Bayesian smoothing: a 1-0 champion never outranks a 9-3 champion; candidates need ≥ 3 games.
- [ ] **Step 2:** Run, fail.
- [ ] **Step 3: Implement.** Death sentences: group deaths by `zone label × phase`; zone labels: "bot-side river", "top-side river", "bot lane", "top lane", "mid lane", "your jungle", "enemy jungle", "your base", "enemy base". Sentence 1 for the top group when share ≥ 0.25 (share as a fraction word: "A third", "Almost half", "A quarter", "Most"); sentence 2 on multi-attacker share when ≥ 0.4 ("usually against two or more"); sentence 3 on phase when one phase holds ≥ 0.5. Phase spans in words: laning "between 8 and 14 minutes" uses the interquartile minutes of that group, rounded. Smart score: `(wins+2)/(games+4)` plus `0.05 × (vs wins − vs losses)` capped ±0.15, plus 0.08 when the champion's damage type is missing on the team, plus 0.05 when durability 3 and no ally has durability ≥ 3.
- [ ] **Step 4:** Pass. Commit "insights: analysis".

### Task 4: Sync engine

**Files:** Create `src/insights/history.js`; modify `src/index.js` (start), `src/store.js` (settings keys `filmAuto:false, tiltGuard:false, tiltLosses:2, tiltMinutes:5, csCards:true, historyWindow:50`), `mock/index.html` (routes from `makeFixtures`, current summoner).

**Interfaces:**
- Consumes: `buildRecord`, `findMe`, `isRiftQueue`.
- Produces: `history = { records: GameRecord[], syncing: boolean, progress: { done, total } }`, `onHistory(fn)`, `syncHistory({ reason }) -> Promise`, `recordById(id)`, `clearHistory()`, `champFacts() -> Promise<Map>` (cached champion json facts).
- [ ] **Step 1:** Implement: page `begIndex/endIndex` by 20 until `historyWindow` Rift games; skip cached ids; per new game details then timeline 300 ms apart; skip and remember ids whose timeline 404s (retry once per client start); refuse while phase is in the no-sync list; persist sorted newest first, trimmed to the window.
- [ ] **Step 2:** Verify in the harness: console shows sync progress; `window.Lumen.history.records.length` equals 58 (60 minus 2 without timeline).
- [ ] **Step 3:** Commit "insights: history sync".

### Task 5: Film Room

**Files:** Create `src/insights/filmroom.js`, `src/insights/postgame.js`; modify `src/vault.js` (tab "Film Room", view `film`, `openVault({ view: "film", gameId })`), `src/styles.css`, `mock/shoot.mjs` (scenes `film`, `film-deaths`, `film-ghost`, `postgame`).

**Interfaces:**
- Consumes: history, `toMap`, `deathPatterns`, `bestGame`, `ghostDiff`.
- Produces: `filmRoomView(ui) -> HTMLElement`, `initPostgame()`.
- [ ] **Step 1:** Layout: game list as the left rail (champion icon, Win/Defeat, K/D/A); main = square map (client `/fe/lol-match-history/map11.png`, vector fallback on error) and story column; gold strip under the map spanning the main width. Modes "This game" and "Death Map" as two tabs in the story column; "Ghost" toggle when `bestGame` exists. Selecting a death shows all ten champion icons at the nearest minute and a sentence. Empty states: no games yet with sync progress; fewer than 15 deaths explains the threshold in words.
- [ ] **Step 2:** Postgame: on phase `EndOfGame`, sync, then show a prompt pinned bottom left "Film Room for this game" for 60 s; auto-open when `filmAuto`.
- [ ] **Step 3:** Screenshots at 1280 and 1600; inspect; fix; commit "insights: film room".

### Task 6: Champ select cards (Matchup Memory and Smart Pick)

**Files:** Create `src/insights/cscards.js`; modify `src/stage.js` (cards live in a right column `.lu-cs-col` that holds the skin card first), `src/styles.css`, mock champ select scene (theirTeam visible champions, pick action in progress).

**Interfaces:**
- Consumes: `matchup`, `smartPick`, `bestGame`, `champFacts`, history (cache only).
- Produces: `renderCsCards(session, column)`, `applyRunes(rec) -> Promise<{ ok, reason }>`.
- [ ] **Step 1:** Matchup card per spec copy; rune button builds page `{ name: "Lumen: <Champion>", primaryStyleId, subStyleId, selectedPerkIds: [...perks, ...shards], current: true }`; update existing page whose name starts with "Lumen:" via PUT, else POST when `ownedPageCount` exceeds the editable pages, else return `{ ok:false, reason:"All rune pages are in use. Delete one or rename one to start with “Lumen:”." }` and change nothing (Review Focus 4).
- [ ] **Step 2:** Smart Pick card only during my in-progress pick action; click PATCHes `{ championId }` on that action (hover only).
- [ ] **Step 3:** Interaction checks: rune write with full pages makes no POST/PUT; Smart Pick click sends PATCH without `completed`. Commit "insights: champ select cards".

### Task 7: Tilt Guard

**Files:** Create `src/insights/tiltguard.js`; modify settings panel in `src/vault.js`.

**Interfaces:**
- Consumes: history, `streakStats`, settings.
- Produces: `initTiltGuard()`, `tiltState() -> { cooldownUntil, losses }`.
- [ ] **Step 1:** Cooldown starts when the latest records in the current session end with `tiltLosses` losses. On search-state `Searching` during cooldown: solo lobby (one member) DELETE the search and show the notice with countdown, reason, own statistic when `situations ≥ 10`, and "Queue anyway" (allows the next search); party lobby toast only (Review Focus 5).
- [ ] **Step 2:** Interaction checks for solo and party. Commit "insights: tilt guard".

### Task 8: Ship

- [ ] Full screenshots and interaction run, detector, README section, build, install to `C:\Program Files\Pengu Loader\plugins\Lumen\index.js`, commit.

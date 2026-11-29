# Lumen Insights: design

Date: 2026-11-29. Status: draft for approval.

## Intent

Lumen so far makes the client a better place for skins. Insights makes it a better place to get better at the game, for one player, from that player's own games. JD asked for features that are new, strong and genuinely helpful for a single person, and chose all five candidates: Film Room, Ghost Run, Tilt Guard, Matchup Memory and Smart Pick.

The thread through all five: the client already holds a detailed record of your games (per-minute positions of all ten players, every kill with map coordinates, runes, items, gold and CS curves). Nobody turns that into insight inside the client. Insights does, locally, with no account, server or API key.

## Goals

1. **Film Room.** After a game, a debrief: your route on the Rift, every death (time, killer, how many attackers), and your gold and CS against your lane opponent. Across games, a **Death Map**: where and when you die most, said in two or three plain sentences.
2. **Ghost Run.** Compare a game with your best game on the same champion, minute by minute (CS, gold, level, position). The ghost's positions appear on the Film Room map.
3. **Tilt Guard.** Notice a losing streak in the current session and add a cooldown before the next queue, with your own history after streaks as the reason.
4. **Matchup Memory.** In champ select: your record on the champion you hover, your record against the visible enemy champions, how you usually died against them, and one click to use the rune page from your best game on that champion.
5. **Smart Pick.** In champ select, before you lock: up to three champions from your own pool that fit this draft, each with its reason in words. Clicking one hovers it, it never locks.

## Non-goals

- Anything in the running game (no in-game overlay, no reading game memory).
- Builds and item recommendations beyond "what you bought in your best game".
- TFT, Arena, ARAM. Summoner's Rift only.
- Live coaching during the game.

## Anti-goals (failure even if it works)

- **Looking up other players.** No names, ranks, match history or win rates of teammates or enemies. Insights only knows champions, never people. This keeps it out of dodge-tool territory and is a product principle.
- **Deciding for the player.** Nothing auto-locks, auto-accepts or auto-dodges. Smart Pick hovers on click; Matchup Memory sets runes on click.
- **Fake certainty.** Every statement carries its sample in words ("in 6 games"). Below a minimum sample (see Thresholds) a statement is not shown at all.
- **Slowing champ select.** Champ select features render from cache only. No network calls to match history during champ select.
- **Number walls.** Few figures, explained. No stat tiles or dashboards (owner preference). Charts only where the shape is the point (gold line, heat zones).

## Constraints

- Pengu Loader v1.1+, plain JS bundled by esbuild into the existing `dist/Lumen/index.js`. Same visual world as Lumen (Hextech gold, sharp corners, skin-light accent).
- Data only from the local client. Endpoints (verified against a dump of LCU types and other projects' code, not yet against a live client):
  - Game list: `GET /lol-match-history/v1/products/lol/current-summoner/matches?begIndex=&endIndex=` (games include only the local participant).
  - Full game: `GET /lol-match-history/v1/games/{gameId}` (all ten participants: championId, teamId, stats incl. win, kills, deaths, perkPrimaryStyle, perkSubStyle, perk0 to perk5, statPerk0 to 2, items; timeline.lane and timeline.role).
  - Timeline: `GET /lol-match-history/v1/game-timelines/{gameId}` (frames each minute: participantFrames with position x,y, totalGold, level, xp, minionsKilled, jungleMinionsKilled; events incl. CHAMPION_KILL with position, killerId, victimId, assistingParticipantIds).
  - End of game: phase `EndOfGame` on `/lol-gameflow/v1/gameflow-phase`; gameId from `/lol-end-of-game/v1/eog-stats-block`.
  - Champion facts: `/lol-game-data/assets/v1/champions/{id}.json` (`tacticalInfo.damageType`, `roles`, `playstyleInfo.durability`).
  - Runes: `/lol-perks/v1/pages` (GET, POST, PUT `/{id}`, DELETE `/{id}`), `/lol-perks/v1/currentpage` (PUT), `/lol-perks/v1/inventory` (owned page count).
  - Queue: `/lol-lobby/v2/lobby/matchmaking/search-state` (observe), `DELETE /lol-lobby/v2/lobby/matchmaking/search` (cancel), `/lol-lobby/v2/lobby` (party size).
  - Champ select: `/lol-champ-select/v1/session` (myTeam, theirTeam championId where visible, actions), `PATCH /lol-champ-select/v1/session/actions/{id}` with `{championId}` to hover.
  - Replay: `POST /lol-replays/v1/rofls/{gameId}/download/graceful`, then `POST /lol-replays/v1/rofls/{gameId}/watch`.
  - Map art: the client's own `map11.png` from the match-history plugin (3708×3708, stylised Hextech Rift). Expected client URL `/fe/lol-match-history/map11.png`; must be confirmed on a live client, with a drawn vector fallback.
- Positions exist once per minute. Routes are drawn as dots joined by lines and labelled as minute marks, never as a smooth path. Kill positions are exact.
- Storage through `DataStore` (Pengu persists it to disk). Only compact derived records are stored, never raw timelines.

## Approaches considered

1. **All local inside the plugin, derived cache in DataStore (chosen).** Fetch from the client, derive compact per-game records, keep them. No install beyond the plugin, works offline, private by construction. Cost: first sync of ~50 games takes about a minute (two requests per game, paced) and must show progress.
2. **Companion local app with a database** (e.g. Python or Node service). More storage and compute, but a second install, a second process, and a local port the client must talk to. Breaks "drop one folder in plugins".
3. **Cloud backend on the Riot API.** Deeper history, but needs an API key, a server, accounts, and sends player data off the machine. Contradicts the product's privacy stance.

JD handed over the how; approach 1 is the call because every feature fits in its limits and it keeps Lumen a single folder.

## Design

### The engine (shared by all five)

**Sync.** On client start (after Lumen's existing data load) and after every game, fetch the game list in pages of 20 until the window is filled (default 50 Summoner's Rift games from ranked solo, ranked flex, normal draft, quickplay/swiftplay; queue ids kept in one table). For each game not yet cached: full game, then timeline, sequential, about 300 ms apart. Abort quietly on errors and retry on the next sync. Never sync during champ select or in game.

**Per-game record** (the only thing stored), roughly 2 to 4 KB each:

- gameId, creation time, duration, queueId, patch (from gameVersion), win
- me: participantId, championId, team side, role (see below), K/D/A, runes (styles, six perks, three shards), final items
- lane opponent: participantId, championId (or null when unsure)
- per minute for me: x, y, total gold, CS (lane plus jungle), level
- per minute for the lane opponent: total gold, CS, level
- deaths: timestamp, x, y, killer championId, attacker count (1 + assisting enemies), whether an ally was within ~2000 units at the nearest frame (labelled approximate)
- kills and assists: timestamp, x, y (for Ghost Run and future use)
- all ten championIds by team (for Matchup Memory and Smart Pick; champions only, never names)

**Role and lane opponent.** `timeline.lane`/`role` are unreliable. Primary signal: my positions at minutes 2 to 10 classified into top, mid, bot or jungle zones; jungle also by jungle CS. Support vs carry in bot by CS. The lane opponent is the enemy with the same derived role. When two enemies tie or confidence is low, opponent is null and lane comparisons are skipped, not guessed.

**Map zones.** One table of polygons in game coordinates (blue and red base, top/mid/bot lane, top and bot river, four jungle quadrants as ally or enemy relative to my side). Used by Death Map sentences and role detection. Game coordinates run roughly 0 to 15000 on both axes; the image mapping is calibrated once against the map art (fountain and Nexus positions) and stored as constants.

**Thresholds.** Minimum samples before a statement is shown: Death Map 15 deaths; matchup record 3 games; streak statistics 10 qualifying situations; Smart Pick candidate 3 games on that champion in the window.

### Film Room

Entry: a new Vault tab "Film Room", and after each game a small Lumen prompt on the end-of-game screen ("Open Film Room"). Auto-open after every game is a setting, off by default (see open decisions).

Layout at 1280×720: map left (square, full height below the top bar), story column right, gold strip along the bottom.

- **This game.** Route as minute dots on the map in the skin-light accent; deaths as crossed markers with minute labels. Hovering or selecting a death shows, on the map, where all ten players were at the nearest minute frame, and in the column: "12:41, killed by Rengar, alone" or "8:02, Lee Sin and two others, 3 against 1". Gold strip: my gold minus opponent gold per minute, with the minute the lead changed sides marked in words.
- **Death Map.** Deaths from the whole window as soft heat zones on the map, filterable by champion and by phase (laning before 14:00, mid game 14 to 25, late after 25). Two or three sentences generated from zone × phase × attacker count, only when they cover a real share of deaths (≥ 25% for a single pattern), e.g. "A third of your deaths happen in the bot-side river between 8 and 14 minutes, usually against two or more."
- **Watch replay.** Downloads and opens the official replay. Lumen cannot seek; it says which minute to jump to.
- Game list: last games as a compact list (champion icon, result, K/D/A in one line) to switch the debrief.

### Ghost Run

Inside Film Room, a toggle "Ghost: your best <champion> game". Best game = the win on that champion in the window with the highest gold at 15 minutes (fallback: the win with the best KDA; none if no win). Shows ghost positions as hollow dots on the map at the same minutes, and a line under the gold strip: CS and gold difference to the ghost per minute. One or two sentences on the biggest gap ("At 10:00 you were 18 CS behind your ghost; it reached 70 CS by 8:00"). Shown only when the current game is on the same champion and at least 10 minutes long.

### Tilt Guard

Opt-in (setting, off by default, introduced once in the Vault). Session = games less than 45 minutes apart. After N losses in a row (default 2), a cooldown of M minutes (default 5) starts. If a queue starts during the cooldown:

- solo lobby: Lumen cancels the search and shows a full-screen notice with the countdown, the reason, and "Queue anyway" (one click overrides for this queue);
- party lobby: no cancel, only a toast, so friends are never pulled out of queue by one player's plugin.

When the history supports it (≥ 10 situations), the notice adds the player's own numbers: "After two losses in a row your next game was a win 4 times out of 13."

### Matchup Memory

In champ select, a second card under the existing skin card (same column, same style), visible from the moment you hover or pick a champion:

- "Your Jinx: 14 games, 9 wins."
- Per visible enemy champion with enough games: "Against Caitlyn: 2 wins in 5." and, when deaths show a pattern, "She killed you 7 times, mostly before 10 minutes."
- Button "Use runes from your best Jinx game": creates or updates a page named "Lumen: Jinx" and makes it current. If no free page and no Lumen page exists, it says so and changes nothing.

Renders from cache only. Collapsible to one line.

### Smart Pick

In champ select, during your pick turn and before you lock, a third card: up to three champions from your pool with one reason each, ordered by a score that combines:

- your smoothed win rate on the champion in the window (Bayesian toward 50%, prior of 4 games);
- your record against the visible enemy champions;
- what your team lacks: damage type mix from allies' `tacticalInfo.damageType` (e.g. all physical), and frontline from `playstyleInfo.durability`;
- the role you are assigned, when the session states it (`myTeam[].assignedPosition` for the local cell; empty in blind pick).

Your pick turn = an action in `session.actions` with `actorCellId` equal to `localPlayerCellId`, `type` "pick", `isInProgress` true and `completed` false. Suggestions disappear once that action completes.

Reasons in words: "Your best recent champion: 7 wins in 10." "Your team has no magic damage yet." Clicking a suggestion hovers it. It never locks, never shows during bans.

### Settings additions

Film Room auto-open; Tilt Guard on/off, losses before cooldown, cooldown length; Matchup and Smart Pick cards on/off; history window (25, 50, 100 games); "Clear Lumen history".

### Preview and testing

The mock client gains a fixture of synthetic but realistic games (labelled synthetic). Best case: JD exports one real game list, one full game and one timeline from devtools (snippet in the plan), anonymised, so fixtures match real shapes. Interaction checks extend the existing `mock/interact.mjs`.

## Build order

1. Engine (sync, records, role and opponent, zones, thresholds) with fixtures.
2. Film Room with Death Map.
3. Ghost Run.
4. Matchup Memory.
5. Smart Pick.
6. Tilt Guard.

Each step ships on its own and is usable before the next starts.

## Calls made by Claude (please check)

- All local, DataStore cache, 50-game window, Summoner's Rift queues only.
- Role and lane opponent derived from positions, skipped when unsure.
- Minimum samples as listed under Thresholds.
- Tilt Guard opt-in; cancels only in solo lobbies.
- Best game for Ghost Run defined by gold at 15 among wins.
- Champ select cards stacked in the right column under the skin card.

## Left to the builder

Zone polygon coordinates and the map image calibration; exact heat rendering; sentence templates beyond the examples; pacing of sync requests; empty, loading and error states for each surface (first sync, fewer games than thresholds, missing timeline, failed rune write).

## Open decisions for JD

1. Tilt Guard: should it cancel the queue in a solo lobby (stronger), or only warn? Draft says cancel, with "Queue anyway".
2. Film Room after a game: prompt on the end-of-game screen (draft), or open automatically every time?
3. Can you export one real game for the fixtures (a short devtools snippet, about two minutes in the client)? Without it the first live run is the first real test.

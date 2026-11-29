<div align="center">

<img src="docs/media/logo.svg" width="72" alt="" />

# Lumen

**See your skins in their best light, and learn from your own games.**<br>
A [Pengu Loader](https://pengu.lol) plugin for the League of Legends client.

[![CI](https://github.com/justinjd00/lumen/actions/workflows/ci.yml/badge.svg)](https://github.com/justinjd00/lumen/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/justinjd00/lumen?color=c8aa6e&label=release)](https://github.com/justinjd00/lumen/releases/latest)
[![Pengu Loader](https://img.shields.io/badge/Pengu%20Loader-1.1%2B-0ac8b9)](https://pengu.lol)
[![License: MIT](https://img.shields.io/badge/license-MIT-785a28)](LICENSE)

<img src="docs/media/champ-select.jpg" width="860" alt="Real League client in champ select with Lumen: the Pool Party Graves splash fills the background and a slim Lumen panel under the enemy team shows the record against Pantheon and Nautilus" />

<sub>Real client, German locale. Lumen speaks English and German.</sub>

</div>

Lumen does two things the client never did. It makes **skins** look and feel the way they should: champ select becomes a stage for the skin you are on, and a Vault shows every skin with a wishlist that tells you when it gets cheaper. And it turns your **match history** into insight: a Film Room after every game, a map of where you keep dying, and honest help in champ select, all from your own games.

Everything runs inside your client. No account, no server, no API key, nothing leaves your PC.

## Install

1. Install [Pengu Loader](https://pengu.lol) and switch **Active Status** on.
2. Download **`Lumen.zip`** from the [latest release](https://github.com/justinjd00/lumen/releases/latest) and unzip it into Pengu's `plugins` folder (Pengu Loader → Plugins → Open folder). You should end up with `plugins/Lumen/index.js`.
3. Restart the League client.

Open Lumen with the Lumen button next to the microphone in the bottom right, with <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>L</kbd>, or from Pengu's command bar.

## Skins

### Reactive champ select
The background becomes the full splash art of the skin you are on, with a slow drift and a wash in the skin's own colours. Skins with an animated splash play it. For a skin you don't own, a slim row says what it costs right now and puts it on your wishlist with one click. Lumen keeps to one slot under the enemy team, so the splash, the carousel, both teams and the chat stay free.

### Vault, wishlist and deals
Every skin for every champion, sorted by your mastery. Owned skins in full colour, the rest muted, with a filter for all, owned or not owned. Each champion shows what it would cost to complete. The wishlist is matched against the weekly sale, your Your Shop offers and the skin shards in your loot ("You have a shard. Upgrade for 1,050 orange essence, you have enough."). You get a notice once when a wishlisted skin gets cheaper.

<table>
<tr>
<td><img src="docs/media/vault.jpg" alt="Vault in a real client with the Twisted Fate collection, 7 of 16 owned" /></td>
<td><img src="docs/media/skin-detail.jpg" alt="Skin detail with shard upgrade hint" /></td>
</tr>
<tr>
<td><img src="docs/media/wishlist.jpg" alt="Wishlist with sale and Your Shop matches" /></td>
<td><img src="docs/media/deals.jpg" alt="Deals grouped by wishlist and champions you play" /></td>
</tr>
</table>

## Insights

### Film Room
After every game, Lumen offers a debrief on the Rift: your route minute by minute, every death with who killed you and how many they were, where all ten champions stood at that moment, and your gold against your lane opponent. *Watch replay* opens the official replay.

<img src="docs/media/film-room.jpg" width="860" alt="Film Room in a real client: a Wukong loss with the route, seven deaths and who was involved, and the gold line against Graves" />

### Death Map
Every death from your last games as heat on the map, filterable by champion and phase, with a few plain sentences about the pattern.

<img src="docs/media/death-map.jpg" width="860" alt="Death Map in a real client: 70 deaths over 14 games with champion and phase filters" />

### Ghost Run
Compare any game with your best game on the same champion: the ghost's route on the map and your CS against it, minute by minute.

<img src="docs/media/ghost-run.jpg" width="860" alt="Ghost Run: dashed route of your best game and a CS comparison line" />

### Matchup Memory and Smart Pick
In champ select: your record on the champion you hover, your record against the enemy picks (records from four games or fewer are drawn quieter), and one click to use the runes from your best game on it, offered only when that game has complete rune data. During your pick turn, up to three champions from your own pool that fit this draft, each with its reason. Clicking hovers. Locking in stays your call.

<img src="docs/media/smart-pick.jpg" width="860" alt="Real League client in the pick phase: the champion grid stays free and Lumen picks Sylas, Karthus and Graves sit under the enemy team" />

### Game analysis
When a game starts, Lumen shows all ten players: rank, the last 20 games, KDA, their record on the champion they picked, main role, streaks and premade groups. In normal champ select you can open it for your teammates. In ranked champ select Lumen shows nothing: Riot hides names there on purpose, and Lumen does not work around that.

### Mode selector, decluttered
A Customize button in the mode selector puts an eye on every tab, game card and queue. Hide the ones you never play; the rest packs neatly. Purely visual, nothing is sent to the client.

### Tilt Guard
Off until you turn it on. After a losing streak, your next solo queue waits a few minutes, with *Queue anyway* one click away. In a party it only tells you, so your friends never get pulled out of queue.

<img src="docs/media/tilt-guard.jpg" width="860" alt="Tilt Guard notice with a break timer" />

## Principles

- **Client-side only.** Lumen never touches game files, game memory or network traffic. In the match you see exactly the skins you own.
- **Champions, never people.** Insights knows which champions were in a game, never who played them. No names, ranks or lookups of other players.
- **Your data stays local.** About 5 KB per game, stored in Pengu's DataStore on your PC. *Clear Lumen history* in the settings deletes it.
- **No fake certainty.** Every statement comes with its sample in words, and below a minimum sample Lumen says nothing.
- **It decides nothing for you.** Nothing auto-locks, auto-accepts or auto-buys. Runes and hovers happen only when you click.

## FAQ

<details>
<summary><b>Will other players or I see skins I don't own in the game?</b></summary>
<br>No. Lumen only changes what the client shows. Unowned skins are marked as such everywhere.
</details>

<details>
<summary><b>Can I get banned for this?</b></summary>
<br>Client mods are a grey area under Riot's terms. Pengu Loader is widely used and tolerated today, but there is no guarantee. Lumen does nothing in the game itself. Use it at your own risk.
</details>

<details>
<summary><b>Which language does Lumen use?</b></summary>
<br>Champion and skin names come from your client, so they appear in your client's language. Lumen's own interface is English for now.
</details>

<details>
<summary><b>The Film Room says it is reading my games. How long does that take?</b></summary>
<br>About a minute the first time (50 games by default). After that, each new game is added within seconds of the end-of-game screen.
</details>

<details>
<summary><b>Something looks wrong after a client update.</b></summary>
<br>Every feature checks that the client still answers before it shows anything, so an update hides a feature instead of breaking the client. Press F12 in the client, copy the lines starting with <code>[Lumen]</code> and <a href="https://github.com/justinjd00/lumen/issues/new?template=bug_report.yml">open an issue</a>.
</details>

## Develop

```sh
npm install
npm run build        # dist/Lumen/index.js
npm test             # unit tests for the Insights engine
npm run preview      # mock League client at http://127.0.0.1:8787 (Python 3)
npm run test:ui      # interaction checks against the mock client
npm run media        # regenerate the README screenshots and clip
```

The preview server stands in for the League client: it serves real game data and art from [CommunityDragon](https://communitydragon.org) and mocks the account endpoints, so Lumen can be built and checked without launching League. Match history in the preview is synthetic (`mock/fixtures.mjs`), and so are the games in the screenshots above.

Plain ES modules, bundled into one file by esbuild. No framework.

<details>
<summary><b>Client endpoints Lumen uses</b></summary>
<br>

| Purpose | Endpoint |
|---|---|
| Skins, champions, skin lines | `/lol-game-data/assets/v1/skins.json`, `champion-summary.json`, `skinlines.json`, `champions/{id}.json` |
| Ownership and prices | `/lol-catalog/v1/items/CHAMPION_SKIN` (falls back to `/lol-inventory/v2/inventory/CHAMPION_SKIN`) |
| Weekly sales, Your Shop | `/lol-store/v1/catalog/sales`, `/lol-yourshop/v1/offers` |
| Shards and essence, RP | `/lol-loot/v1/player-loot`, `/lol-inventory/v1/wallet/RP` |
| Mains | `/lol-champion-mastery/v1/local-player/champion-mastery` |
| Champ select | `/lol-champ-select/v1/session` (socket), `PATCH /lol-champ-select/v1/session/actions/{id}` (hover on click) |
| Match history | `/lol-match-history/v1/products/lol/current-summoner/matches`, `/games/{id}`, `/game-timelines/{id}` |
| Post-game | `/lol-gameflow/v1/gameflow-phase`, `/lol-end-of-game/v1/eog-stats-block` |
| Runes (on click) | `/lol-perks/v1/pages`, `/lol-perks/v1/inventory`, `/lol-perks/v1/currentpage` |
| Tilt Guard | `/lol-lobby/v2/lobby/matchmaking/search-state`, `/lol-lobby/v2/lobby`, `DELETE /lol-lobby/v2/lobby/matchmaking/search` |
| Replays | `/lol-replays/v1/rofls/{id}/download/graceful`, `/watch`, `/lol-replays/v1/metadata/{id}` |
| Profile background (owned skins, on click) | `POST /lol-summoner/v1/current-summoner/summoner-profile` |
| Map art | `/fe/lol-match-history/map11.png` (drawn fallback if missing) |
</details>

## Contributing

Ideas, bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [changelog](CHANGELOG.md).

## License and legal

[MIT](LICENSE) © Justin Dewitz

Lumen isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc. Skin art in the screenshots belongs to Riot Games.

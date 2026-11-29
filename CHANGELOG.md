# Changelog

## 0.3.0

- Game analysis: when a game starts, a Lumen modal shows all ten players with rank, the last 20 games as pips, KDA, record on the champion they picked, main role, streaks and premade groups (party id, or two shared recent games). In normal champ select it shows only teammates the client shows by name; in ranked champ select, where Riot hides names, Lumen reads nobody.
- Mode selector tweaks: a Lumen "Customize" button in the mode selector puts an eye on every tab, game card and queue. Hidden ones stay hidden (keyed by ids, so language changes don't matter); the selected card and queue always stay visible. Purely visual.
- Champ select fits the real client: one slim panel under the enemy team, drawn like the client's own rows. The splash, carousel, both teams, the champion grid and the chat stay free.
- Lumen speaks German and English, following the client's language.
- Pick phase: suggestions sit in one line each. Ban phase: Lumen stays out of the way.
- The skin row appears only for skins you don't own. For owned skins the selected skin from the session is used, so the card can no longer show the wrong skin.
- Matchups from four games or fewer are drawn quieter. Runes are offered only from a game with complete rune data.
- The panel can be dragged or folded; a plain click no longer moves it. No loose launcher next to the champ select chat.
- Runes from your best game work again: match history no longer carries stat shards, so Lumen takes the six runes and both trees from that game and the shards from your current page. Live tested: the client gets a valid "Lumen: <champion>" page.
- New panel look: one pip per game in the client's victory and defeat colours, a marker for enemies who often killed you, and a runes button with keystone, secondary tree and the KDA of that game.
- The Vault and the Film Room speak German too, Death Map sentences included.
- Film Room: the story column no longer hides behind the map in the real client.
- History: each game is stored once. The client only hands out your last 20 games, so Lumen keeps collecting as you play.
- README screenshots of champ select, Vault, Film Room and Death Map come from a real client.

## 0.2.1, 2026-11-29

- The corner button opens the Vault on click again. The client's own window layers could swallow the click; Lumen's buttons now sit above them and catch clicks on their area first.

## 0.2.0, 2026-11-29

Insights: Lumen now learns from your own games.

- **Film Room** after every game: route, deaths with attackers and all champions' positions, gold against your lane opponent, replay button.
- **Death Map** across your last games, with plain-language patterns, champion and phase filters.
- **Ghost Run**: compare a game with your best game on the same champion.
- **Matchup Memory** in champ select, with runes from your best game on one click.
- **Smart Pick** during your pick turn, from your own champion pool. Hover only.
- **Tilt Guard** (opt-in): a short break before the next solo queue after a losing streak.
- Vault: filter for all, owned or not owned skins.

## 0.1.0, 2026-11-29

First release.

- Reactive champ select: full splash stage, animated splashes, skin colour wash, skin card.
- Vault with every skin, cost to complete, wishlist, weekly sales, Your Shop and shard matching.
- Deal alerts for wishlisted skins.

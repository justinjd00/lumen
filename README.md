# Lumen

A [Pengu Loader](https://pengu.lol) plugin that makes the League Client a better place to look at and collect skins.

- **Reactive champ select.** The background follows the skin you are on: full splash art, the client's animated splash where a skin has one, a slow drift, and a wash in the skin's own colours. A small card says whether you own the skin and what it costs right now.
- **Vault.** Every skin for every champion, sorted by your mastery. Owned skins in full colour, the rest muted. Cost to complete, weekly sales, Your Shop offers, and skin shards in your loot with a check for whether you have enough orange essence.
- **Wishlist.** Heart a skin in the Vault or in champ select. Lumen tells you when it goes on sale or shows up in Your Shop.

Lumen is client-side only. It never pretends you own a skin, and it never touches game files, game memory or network traffic. In the match you see exactly what you own. All data comes from the client you already run (LCU endpoints and `/lol-game-data` assets).

## Install

1. Install [Pengu Loader](https://pengu.lol) and activate it.
2. Copy the `Lumen` folder from a release (or `dist/Lumen` after a build) into Pengu's `plugins` folder.
3. Restart the client.

Open the Vault with the corner button, `Ctrl+Shift+L`, or the Pengu command bar ("Lumen").

## Settings

The gear in the Vault turns off the champ select stage, motion, animated splashes, deal alerts and the corner button. You can also enter your own euro price per 1,000 RP to see estimates; it stays hidden at 0.

## Develop

```sh
npm install
npm run build        # dist/Lumen/index.js
npm run preview      # mock client at http://127.0.0.1:8787
npm run shots        # screenshots of every scene into shots/
npm run test:ui      # interaction checks against the mock client
```

The preview server stands in for the League Client: it serves real game data and art from CommunityDragon and mocks the account endpoints, so the plugin can be built and checked without launching League.

### Endpoints used

| Purpose | Endpoint |
|---|---|
| Skins, champions, skin lines | `/lol-game-data/assets/v1/skins.json`, `champion-summary.json`, `skinlines.json` |
| Ownership and prices | `/lol-catalog/v1/items/CHAMPION_SKIN` (falls back to `/lol-inventory/v2/inventory/CHAMPION_SKIN`) |
| Weekly sales | `/lol-store/v1/catalog/sales` |
| Your Shop | `/lol-yourshop/v1/offers` (revealed offers only) |
| Shards and essence | `/lol-loot/v1/player-loot` |
| Mains | `/lol-champion-mastery/v1/local-player/champion-mastery` |
| RP | `/lol-inventory/v1/wallet/RP` |
| Champ select | `/lol-champ-select/v1/session` (socket) |
| Profile background (owned skins, on click) | `POST /lol-summoner/v1/current-summoner/summoner-profile` |

Every call fails soft: if a client update removes an endpoint, the matching feature hides instead of breaking the client.

## Disclaimer

Lumen is not endorsed by or affiliated with Riot Games. Client mods are a grey area under Riot's terms; Pengu Loader is tolerated today with no guarantee. Use at your own risk.

## License

MIT

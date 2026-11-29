# Contributing to Lumen

Thanks for helping. Lumen is small on purpose, so a few rules keep it that way.

## Ground rules

- **Client-side only.** No game files, no game memory, no injection, no network interception. Pull requests that cross this line are closed.
- **Champions, never people.** Nothing may store, show or look up names, ranks or match history of other players.
- **Nothing acts on its own.** No auto-lock, auto-accept, auto-dodge or auto-buy. Writes to the client happen only on a user click (Tilt Guard's opt-in queue pause is the one exception, and it never touches a party lobby).
- **Fail quietly.** Every endpoint can disappear after a client update. Use `get(path, fallback)` from `src/lcu.js` and hide a feature instead of throwing.

## Getting started

```sh
npm install
npm run preview      # mock client on http://127.0.0.1:8787 (needs Python 3)
npm run build
npm test
npm run test:ui
```

Open `http://127.0.0.1:8787/?scene=vault` (or `champselect`, `film`, `wishlist`, `sales`, `tilt`, `champselect&pick=1`) to see a scene. The mock serves real game data and art from CommunityDragon; match history is synthetic.

## Layout

| Path | What lives there |
|---|---|
| `src/lcu.js`, `src/store.js`, `src/data.js` | Client access, persistence, the skin model |
| `src/stage.js`, `src/vault.js`, `src/launcher.js` | Champ select stage, Vault, corner button and deal alerts |
| `src/insights/` | Match history engine (`record.js`, `analysis.js`, `history.js`) and its UI |
| `tests/` | Unit tests for the pure modules (`node --test`) |
| `mock/` | Preview server, fixtures, screenshot and interaction scripts |

Pure logic goes in modules without DOM or fetch, so it can be unit-tested.

## Pull requests

1. One change per pull request, with a short description of why.
2. `npm test` and `npm run test:ui` pass.
3. UI changes come with a screenshot from the mock client.
4. Copy is plain English, without em dashes, and every statement about the player's games carries its sample ("in 6 games").

## Reporting bugs

Use the bug report template. The most useful thing you can include is the console output: press F12 in the client and copy the lines starting with `[Lumen]`.

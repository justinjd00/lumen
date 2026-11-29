# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Plain JavaScript ES modules bundled with esbuild into a single `index.js` Pengu Loader plugin. No framework. Runs inside the League of Legends Client (CEF/Chromium).

## Users
League of Legends players who run Pengu Loader and care about skins: they browse skins for their mains, wait for sales, and want champion select to look and feel better. Published as public open source on GitHub; strangers install it, so setup and copy must be clear without the author.

## Product Purpose
Lumen makes the League Client a better place to see and collect skins, client-side only. Two parts:
1. Reactive champion select: the stage reacts to the skin you are on (full-bleed splash art, animated splash where it exists, palette-tinted accents) with a compact skin card.
2. Vault: a collection view for your mains with a wishlist, weekly sale and Your Shop matching, cost to complete, and skin shard upgrade hints.
Success: people keep it installed because the Vault tells them when a wanted skin is cheap, and share clips because champ select looks great.

## Positioning
Honest, client-side only. It never pretends you own skins and never touches game files, memory or network traffic. All data comes from the local client (LCU endpoints and `/lol-game-data` assets).

## Operating Context
Runs in a ~1280x720 (scales to 1600x900/1920x1080) client window. Champ select is timed, so the stage must never block or slow picking. The Vault is opened on demand over the client.

## Capabilities and Constraints
- Pengu Loader v1.1+ plugin API: `init(context)` with `context.socket.observe`, `context.rcp`; `window.DataStore`, `window.Toast`.
- Data: `/lol-game-data/assets/v1/skins.json`, `champion-summary.json`, `skinlines.json`; `/lol-catalog/v1/items/CHAMPION_SKIN` (owned, prices); `/lol-store/v1/catalog/sales`; `/lol-yourshop/v1/offers`; `/lol-loot/v1/player-loot` (shards, essence); `/lol-champion-mastery/v1/local-player/champion-mastery`; `/lol-champ-select/v1/session`.
- Only 13 skins have animated splash videos; static splash art is the default.
- Read-only toward the account except setting the profile background on an owned skin, which is an explicit user click.
- Must degrade gracefully when an endpoint is missing after a client update.

## Brand Commitments
Name: Lumen. Riot names and assets are referenced from the client, not redistributed. Not affiliated with Riot Games.

## Evidence on Hand
No users, testimonials or metrics yet. Do not invent any.

## Product Principles
1. Honest over flashy: never fake ownership.
2. Champ select time is sacred: nothing blocks, everything can be turned off.
3. Useful every week: the wishlist and sale match is the reason to keep it.
4. Survive client updates: feature-detect, fail quietly, never break the client.

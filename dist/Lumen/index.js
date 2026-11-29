/**
 * @name Lumen
 * @author justinjd00
 * @description Reactive champ select and a skin Vault with wishlist, deals and shard hints. Client-side only.
 * @link https://github.com/justinjd00/lumen
 */

// src/styles.css
var styles_default = `/* Lumen. Inherits the League Client's Hextech world: blue-black ground,
   gold hairlines, sharp corners, Beaufort display and Spiegel body.
   One idea on top: the accent is the light of the skin you are looking at. */

:root {
  --lu-ground: #010a13;
  --lu-panel: #0a1428;
  --lu-iron: #1e2328;
  --lu-gold-1: #f0e6d2;
  --lu-gold-2: #cdbe91;
  --lu-gold-3: #c8aa6e;
  --lu-gold-4: #785a28;
  --lu-gold-5: #463714;
  --lu-grey-1: #a09b8c;
  --lu-grey-2: #5c5b57;
  --lu-deal: #0ac8b9;
  --lu-win: #0acbe6;
  --lu-lose: #e84057;
  --lu-shard: #e8a15a;
  --lu-accent: #c8aa6e;
  --lu-deep: #1e2328;
  --lu-glow: rgba(200, 170, 110, 0.35);
  --lu-display: var(--font-display, "Beaufort for LOL", "Beaufort", Georgia, serif);
  --lu-body: var(--font-body, "Spiegel", "Segoe UI", Arial, sans-serif);
  --lu-ease: cubic-bezier(0.16, 1, 0.3, 1);
}

/* ---------------- champ select stage ---------------- */

html.lumen-stage-on .champion-select .uikit-background-switcher,
html.lumen-stage-on .champion-select .champion-select-background {
  opacity: 0 !important;
}

#lu-stage {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background: var(--lu-ground);
}

.lu-stage-drift {
  position: absolute;
  inset: -3%;
  transform: translate3d(var(--lu-px, 0), var(--lu-py, 0), 0);
  transition: transform 900ms var(--lu-ease);
}

.lu-stage-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 700ms var(--lu-ease);
}
.lu-stage-layer.is-front { opacity: 1; }

.lu-stage-layer img,
.lu-stage-layer video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 22%;
  transform: scale(1.04);
}

.lu-motion .lu-stage-layer.is-front img,
.lu-motion .lu-stage-layer.is-front video {
  animation: lu-drift 34s ease-in-out infinite alternate;
}

@keyframes lu-drift {
  from { transform: scale(1.04) translate3d(0, 0, 0); }
  to { transform: scale(1.12) translate3d(-1.6%, -1.1%, 0); }
}

.lu-stage-wash {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(110% 70% at 50% 115%, color-mix(in srgb, var(--lu-deep) 92%, transparent) 0%, transparent 62%),
    linear-gradient(180deg, color-mix(in srgb, var(--lu-glow) 60%, transparent) 0%, transparent 38%);
  mix-blend-mode: normal;
  transition: background 900ms var(--lu-ease);
}

.lu-stage-vignette {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(1, 10, 19, 0.82) 0%, rgba(1, 10, 19, 0.2) 24%, rgba(1, 10, 19, 0) 40%, rgba(1, 10, 19, 0) 62%, rgba(1, 10, 19, 0.7) 100%),
    linear-gradient(180deg, rgba(1, 10, 19, 0.55) 0%, rgba(1, 10, 19, 0) 18%, rgba(1, 10, 19, 0) 58%, rgba(1, 10, 19, 0.88) 100%);
}

/* Lumen in champ select. The client owns the centre (grid, splash,
   carousel), both team columns and the chat in the bottom left, so Lumen
   lives in one slot: under the enemy team, above the Quit button. It is
   drawn like the client's own team rows, a fading panel with hairlines,
   not a floating box. Layout is 1280x720 logical in every client size. */
.lu-cs-col {
  position: absolute;
  right: 20px;
  bottom: 58px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  width: 262px;
  max-height: 166px;
  color: var(--lu-gold-1);
  font-family: var(--lu-body);
  background: linear-gradient(270deg, rgba(1, 10, 19, 0.9), rgba(1, 10, 19, 0.62));
  border-top: 1px solid rgba(120, 90, 40, 0.75);
  border-bottom: 1px solid rgba(120, 90, 40, 0.4);
  pointer-events: auto;
  animation: lu-card-in 380ms var(--lu-ease) both;
}
.lu-cs-col::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -1px;
  height: 1px;
  background: linear-gradient(270deg, var(--lu-accent), transparent 85%);
  box-shadow: 0 0 10px var(--lu-glow);
  transition: background 600ms var(--lu-ease);
  pointer-events: none;
}
.lu-cs-col.is-empty { display: none; }
.lu-cs-col.is-placed { right: auto; bottom: auto; }
.lu-cs-col.is-dragging { opacity: 0.85; }

.lu-cs-bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 22px;
  padding: 0 2px 0 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lu-gold-3);
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.lu-cs-col.is-dragging .lu-cs-bar { cursor: grabbing; }
.lu-cs-bar .lu-mark { width: 11px; height: 11px; color: var(--lu-accent); }
.lu-cs-grip { flex: 1; }
.lu-cs-fold {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  color: var(--lu-gold-3);
  background: none;
  border: 0;
  cursor: pointer;
}
.lu-cs-fold .lu-icon { width: 12px; height: 12px; transition: transform 200ms var(--lu-ease); }
.lu-cs-fold:hover { color: var(--lu-gold-1); }
.lu-cs-fold:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: -2px; }
.lu-cs-col.is-folded .lu-cs-fold .lu-icon { transform: rotate(-90deg); }
.lu-cs-col.is-folded .lu-cs-cards { display: none; }

.lu-cs-cards {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;
}
.lu-cs-cards::-webkit-scrollbar { display: none; }

/* Cards inside the slot are sections of one panel, split by a hairline. */
.lu-cs-cards > .lu-card {
  padding: 4px 8px 5px;
  background: none;
  border: 0;
  border-top: 1px solid rgba(120, 90, 40, 0.35);
  box-shadow: none;
  backdrop-filter: none;
  animation: none;
}
.lu-cs-cards > .lu-card::before { display: none; }
.lu-cs-cards .lu-card-name { font-size: 13px; letter-spacing: 0.05em; }

/* Skin row: only for a skin you don't own (owned is already obvious). */
.lu-cs-cards > .lu-skincard { padding: 4px 6px 5px 8px; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 8px; }
.lu-skincard .lu-skin-text { min-width: 0; }
.lu-skincard .lu-card-name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.lu-skincard .lu-card-price { margin: 2px 0 0; gap: 2px 8px; font-size: 12px; }
.lu-skincard .lu-card-price .lu-icon { width: 13px; height: 13px; }
.lu-skincard .lu-card-actions { margin: 0; padding: 0; border: 0; gap: 2px; }
.lu-skincard .lu-iconbtn { width: 26px; height: 26px; }
.lu-cs-cards > .lu-skincard.is-quiet, .lu-skincard.is-quiet { display: none; }

/* Pick phase: matchup and skin wait for the loadout. */
.lu-cs-col.is-pick .lu-skincard,
.lu-cs-col.is-pick .lu-mu,
.lu-cs-col.is-pick .lu-pick > .lu-card-name,
.lu-cs-col.is-pick .lu-pick-note { display: none; }
.lu-cs-col.is-pick .lu-cs-cards > .lu-card { padding: 2px 4px 4px; }
.lu-cs-col.is-pick .lu-pick-list { margin: 0; gap: 0; }
.lu-cs-col.is-pick .lu-pick-row { gap: 8px; padding: 4px 5px; }
.lu-cs-col.is-pick .lu-pick-row img { width: 28px; height: 28px; }
.lu-cs-col.is-pick .lu-pick-text { display: grid; grid-template-columns: 74px 58px 34px minmax(0, 1fr); align-items: center; gap: 8px; min-width: 0; }
.lu-cs-col.is-pick .lu-pick-text b { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.lu-pick-text .lu-pips { flex: none; }
.lu-cs-col.is-pick .lu-pick-text b { flex: none; }
.lu-cs-col.is-pick .lu-pick-text small { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

.lu-card {
  position: relative;
  flex: none;
  padding: 16px 18px 14px;
  color: var(--lu-gold-1);
  font-family: var(--lu-body);
  background: linear-gradient(180deg, rgba(1, 10, 19, 0.86), rgba(1, 10, 19, 0.72));
  border: 1px solid var(--lu-gold-5);
  box-shadow: 0 18px 36px -18px rgba(0, 0, 0, 0.9);
  backdrop-filter: blur(8px);
  pointer-events: auto;
  animation: lu-card-in 380ms var(--lu-ease) both;
}

.lu-card::before {
  content: "";
  position: absolute;
  left: -1px;
  right: -1px;
  top: -1px;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--lu-accent) 30%, var(--lu-accent) 70%, transparent);
  transition: background 600ms var(--lu-ease);
}

@keyframes lu-card-in {
  from { opacity: 0; transform: translate3d(0, -6px, 0); }
  to { opacity: 1; transform: none; }
}

.lu-card-name {
  font-family: var(--lu-display);
  font-size: 19px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  text-wrap: balance;
}

.lu-card-meta {
  margin-top: 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--lu-gold-2);
}

.lu-card-price {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin-top: 12px;
}

.lu-card-note {
  margin-top: 4px;
  font-size: 12px;
  color: var(--lu-grey-1);
}

.lu-card-actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(120, 90, 40, 0.35);
}

/* ---------------- shared atoms ---------------- */

.lu-icon { flex: none; display: block; }
.lu-mark { flex: none; display: block; }

.lu-state {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 600;
  color: var(--lu-gold-1);
  font-variant-numeric: tabular-nums;
}
.lu-state .lu-icon { width: 15px; height: 15px; }
.lu-state.is-owned { color: var(--lu-gold-3); }
.lu-state.is-deal { color: var(--lu-deal); }
.lu-state.is-shard { color: var(--lu-shard); font-weight: 500; }
.lu-state.is-muted { color: var(--lu-grey-1); font-weight: 500; }

.lu-was {
  font-size: 12px;
  color: var(--lu-grey-2);
  font-variant-numeric: tabular-nums;
}

.lu-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 16px;
  font-family: var(--lu-body);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--lu-gold-2);
  background: linear-gradient(180deg, #1e2328, #161a1e);
  border: 1px solid var(--lu-gold-3);
  cursor: pointer;
  transition: color 160ms, background 160ms, border-color 160ms;
}
.lu-btn .lu-icon, .lu-btn .lu-mark { width: 16px; height: 16px; }
.lu-btn:hover { color: var(--lu-gold-1); background: linear-gradient(180deg, #2a2f34, #1e2328); border-color: var(--lu-gold-1); }
.lu-btn:active { background: #0f1317; }
.lu-btn:disabled { opacity: 0.5; cursor: progress; }
.lu-btn.is-on { color: var(--lu-accent); border-color: var(--lu-accent); }

.lu-btn-quiet {
  height: 28px;
  padding: 0 10px;
  font-size: 11px;
  background: transparent;
  border-color: var(--lu-gold-4);
}
.lu-btn-quiet:hover { background: rgba(200, 170, 110, 0.08); border-color: var(--lu-gold-3); }

.lu-btn:focus-visible,
.lu-iconbtn:focus-visible,
.lu-tab:focus-visible,
.lu-champ:focus-visible,
.lu-skin:focus-visible,
.lu-heart:focus-visible,
.lu-row-hit:focus-visible,
#lu-launcher:focus-visible {
  outline: 2px solid var(--lu-accent);
  outline-offset: 2px;
}

/* ---------------- launcher ---------------- */

#lu-launcher {
  position: fixed;
  left: 14px;
  bottom: 14px;
  z-index: 2147483000; /* above the client's own layers */
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: var(--lu-gold-3);
  background: rgba(1, 10, 19, 0.88);
  border: 1px solid var(--lu-gold-4);
  cursor: pointer;
  transition: color 160ms, border-color 160ms;
}
#lu-launcher:hover { color: var(--lu-gold-1); border-color: var(--lu-gold-3); }
/* Docked in the client's bottom right bar, after the microphone. */
#lu-launcher.is-docked {
  position: relative;
  left: auto;
  bottom: auto;
  z-index: auto;
  flex: none;
  width: 30px;
  height: 32px;
  margin: 0 0 0 2px;
  color: var(--lu-grey-1);
  background: transparent;
  border: 1px solid transparent;
}
#lu-launcher.is-docked .lu-mark { width: 18px; height: 18px; }
#lu-launcher.is-docked:hover { color: var(--lu-gold-1); border-color: transparent; background: rgba(200, 170, 110, 0.08); }
#lu-launcher.is-docked.has-deal::after { top: 4px; right: 3px; width: 6px; height: 6px; box-shadow: 0 0 0 1.5px #010a13; }

#lu-launcher.has-deal::after {
  content: "";
  position: absolute;
  top: -4px;
  right: -4px;
  width: 8px;
  height: 8px;
  background: var(--lu-deal);
  transform: rotate(45deg);
  box-shadow: 0 0 0 2px var(--lu-ground);
}

/* ---------------- vault ---------------- */

#lu-vault {
  position: fixed;
  inset: 0;
  z-index: 2147483001;
  overflow: hidden;
  color: var(--lu-gold-1);
  font-family: var(--lu-body);
  font-size: 13px;
  line-height: 1.45;
  background: var(--lu-ground);
  animation: lu-vault-in 260ms var(--lu-ease) both;
}
#lu-vault *, #lu-vault *::before, #lu-vault *::after { box-sizing: border-box; }
#lu-vault ::selection { background: var(--lu-accent); color: var(--lu-ground); }
#lu-vault button { font: inherit; }

@keyframes lu-vault-in {
  from { opacity: 0; transform: scale(1.01); }
  to { opacity: 1; transform: none; }
}

.lu-backdrop {
  position: absolute;
  inset: -60px;
  background-size: cover;
  background-position: 50% 25%;
  filter: blur(26px) saturate(1.25) brightness(0.42);
  transform: scale(1.08);
  transition: background-image 600ms;
}

.lu-shell {
  position: relative;
  display: grid;
  grid-template-rows: 56px minmax(0, 1fr);
  height: 100%;
  background:
    linear-gradient(180deg, rgba(1, 10, 19, 0.5), rgba(1, 10, 19, 0.82) 40%),
    radial-gradient(80% 60% at 70% 0%, color-mix(in srgb, var(--lu-glow) 50%, transparent), transparent 70%);
}

.lu-top {
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 0 14px 0 22px;
  border-bottom: 1px solid rgba(120, 90, 40, 0.55);
  background: rgba(1, 10, 19, 0.55);
}

.lu-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--lu-display);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--lu-gold-1);
}
.lu-brand .lu-mark { color: var(--lu-accent); transition: color 600ms; }

.lu-tabs { display: flex; height: 100%; gap: 4px; }

.lu-tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 7px;
  height: 100%;
  padding: 0 12px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--lu-grey-1);
  background: none;
  border: 0;
  cursor: pointer;
  transition: color 160ms;
}
.lu-tab:hover { color: var(--lu-gold-1); }
.lu-tab.is-active { color: var(--lu-gold-1); }
.lu-tab.is-active::after {
  content: "";
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: -1px;
  height: 2px;
  background: var(--lu-accent);
  transition: background 600ms;
}
.lu-tab-count {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0;
  color: var(--lu-gold-3);
  font-variant-numeric: tabular-nums;
}

.lu-wallet {
  margin-left: auto;
  font-size: 12px;
  color: var(--lu-grey-1);
  white-space: pre;
  font-variant-numeric: tabular-nums;
}

.lu-iconbtn {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  color: var(--lu-gold-2);
  background: none;
  border: 1px solid transparent;
  cursor: pointer;
  transition: color 160ms, border-color 160ms;
}
.lu-iconbtn:hover, .lu-iconbtn.is-on { color: var(--lu-gold-1); border-color: var(--lu-gold-4); }

.lu-body {
  display: grid;
  grid-template-columns: 236px minmax(0, 1fr);
  min-height: 0;
}
.lu-body.is-solo { grid-template-columns: minmax(0, 1fr); }

/* rail */

.lu-rail {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: rgba(1, 10, 19, 0.6);
  border-right: 1px solid rgba(70, 55, 20, 0.9);
}

.lu-search-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 14px 14px 8px;
  padding: 0 10px;
  height: 34px;
  color: var(--lu-grey-1);
  background: var(--lu-ground);
  border: 1px solid var(--lu-gold-5);
  transition: border-color 160ms;
}
.lu-search-wrap:focus-within { border-color: var(--lu-accent); }
.lu-search-wrap .lu-icon { width: 16px; height: 16px; }

.lu-search {
  flex: 1;
  min-width: 0;
  height: 100%;
  font: inherit;
  color: var(--lu-gold-1);
  background: none;
  border: 0;
  outline: 0;
  caret-color: var(--lu-accent);
}
.lu-search::placeholder { color: var(--lu-grey-1); }
.lu-search::-webkit-search-cancel-button { filter: sepia(1) saturate(2) hue-rotate(5deg); }

.lu-rail-list { flex: 1; overflow-y: auto; padding: 4px 0 16px; }

.lu-champ {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 42px;
  padding: 0 14px;
  text-align: left;
  color: var(--lu-gold-2);
  background: none;
  border: 0;
  cursor: pointer;
  transition: background 160ms, color 160ms;
}
.lu-champ img { width: 30px; height: 30px; border: 1px solid var(--lu-gold-5); transition: border-color 160ms; }
.lu-champ:hover { color: var(--lu-gold-1); background: rgba(200, 170, 110, 0.06); }
.lu-champ.is-active { color: var(--lu-gold-1); background: linear-gradient(90deg, rgba(200, 170, 110, 0.16), rgba(200, 170, 110, 0) 85%); }
.lu-champ.is-active img { border-color: var(--lu-accent); }
.lu-champ-name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 13px; font-weight: 600; }
.lu-champ-wish { color: var(--lu-accent); }
.lu-champ-wish .lu-icon { width: 12px; height: 12px; }
.lu-champ-count { font-size: 11px; color: var(--lu-grey-2); font-variant-numeric: tabular-nums; }
.lu-champ.is-active .lu-champ-count { color: var(--lu-grey-1); }

/* main */

.lu-main {
  position: relative;
  min-height: 0;
  overflow-y: auto;
  padding: 26px 32px 48px;
}
.lu-main-solo { padding: 30px 48px 56px; }
.lu-main-detail { padding: 0; overflow: hidden; }

.lu-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 22px;
}

.lu-title {
  margin: 0;
  font-family: var(--lu-display);
  font-size: 34px;
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--lu-gold-1);
}

.lu-sub { margin: 8px 0 0; max-width: 70ch; font-size: 13px; color: var(--lu-grey-1); font-variant-numeric: tabular-nums; }

.lu-toggle, .lu-setting {
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  user-select: none;
}
.lu-toggle { flex: none; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--lu-gold-2); }
.lu-toggle input, .lu-setting input[type="checkbox"] { position: absolute; opacity: 0; pointer-events: none; }
.lu-toggle-box {
  position: relative;
  flex: none;
  width: 15px;
  height: 15px;
  border: 1px solid var(--lu-gold-4);
  background: var(--lu-ground);
  transition: background 160ms, border-color 160ms;
}
input:checked + .lu-toggle-box { background: var(--lu-accent); border-color: var(--lu-accent); }
input:checked + .lu-toggle-box::after {
  content: "";
  position: absolute;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 8px;
  border: solid var(--lu-ground);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
input:focus-visible + .lu-toggle-box { outline: 2px solid var(--lu-accent); outline-offset: 2px; }

.lu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
  gap: 22px 14px;
}

.lu-skin { position: relative; cursor: pointer; outline: none; }

.lu-skin-art {
  position: relative;
  aspect-ratio: 308 / 560;
  overflow: hidden;
  background: var(--lu-iron);
  border: 1px solid var(--lu-gold-5);
  transition: border-color 200ms, transform 300ms var(--lu-ease), box-shadow 300ms var(--lu-ease);
}
.lu-skin-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.55) brightness(0.74);
  transition: filter 300ms, transform 500ms var(--lu-ease);
}
.lu-skin.is-owned .lu-skin-art { border-color: var(--lu-gold-4); }
.lu-skin.is-owned .lu-skin-art img { filter: none; }
.lu-skin.has-deal .lu-skin-art img { filter: saturate(0.85) brightness(0.9); }
.lu-skin:hover .lu-skin-art, .lu-skin:focus-visible .lu-skin-art {
  border-color: var(--lu-accent);
  transform: translate3d(0, -3px, 0);
  box-shadow: 0 14px 24px -14px rgba(0, 0, 0, 0.95);
}
.lu-skin:hover .lu-skin-art img, .lu-skin:focus-visible .lu-skin-art img { filter: none; transform: scale(1.04); }

.lu-flag {
  position: absolute;
  top: 0;
  left: 0;
  padding: 3px 7px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--lu-ground);
  background: var(--lu-deal);
}

.lu-shard-pip {
  position: absolute;
  left: 6px;
  bottom: 6px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  color: var(--lu-shard);
  background: rgba(1, 10, 19, 0.75);
}
.lu-shard-pip .lu-icon { width: 15px; height: 15px; }

.lu-heart {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: var(--lu-gold-1);
  background: rgba(1, 10, 19, 0.7);
  border: 0;
  cursor: pointer;
  transition: opacity 160ms, color 160ms, transform 160ms var(--lu-ease);
}
.lu-heart .lu-icon { width: 17px; height: 17px; }
.lu-heart:hover { color: var(--lu-accent); }
.lu-heart:active { transform: scale(0.9); }
.lu-heart.is-on { color: var(--lu-accent); }
.lu-heart.on-art { position: absolute; top: 4px; right: 4px; opacity: 0; }
.lu-skin:hover .lu-heart.on-art, .lu-heart.on-art.is-on, .lu-heart.on-art:focus-visible { opacity: 1; }
.lu-heart.in-row { position: relative; z-index: 2; background: none; }

.lu-skin-name {
  margin-top: 9px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--lu-gold-1);
}
.lu-skin-state { display: flex; align-items: baseline; gap: 8px; margin-top: 3px; }
.lu-skin-state .lu-state { font-size: 12px; }

/* detail */

.lu-detail { position: absolute; inset: 0; overflow: hidden; animation: lu-detail-in 420ms var(--lu-ease) both; }
@keyframes lu-detail-in {
  from { opacity: 0; clip-path: inset(0 0 0 6%); }
  to { opacity: 1; clip-path: inset(0 0 0 0); }
}

.lu-hero-media {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 60% 22%;
}

.lu-hero-fade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(1, 10, 19, 0.92) 0%, rgba(1, 10, 19, 0.7) 32%, rgba(1, 10, 19, 0) 62%),
    linear-gradient(0deg, rgba(1, 10, 19, 0.95) 0%, rgba(1, 10, 19, 0) 48%);
}

.lu-hero-info {
  position: absolute;
  left: 40px;
  bottom: 34px;
  width: min(560px, calc(100% - 80px));
}

.lu-hero-name {
  margin: 0;
  font-family: var(--lu-display);
  font-size: 42px;
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  text-wrap: balance;
  color: var(--lu-gold-1);
  text-shadow: 0 2px 18px rgba(1, 10, 19, 0.8);
}

.lu-hero-meta {
  margin: 10px 0 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lu-gold-2);
}

.lu-hero-desc {
  margin: 14px 0 0;
  max-width: 62ch;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 13px;
  line-height: 1.55;
  color: #c9c3b3;
}

.lu-paths { margin-top: 18px; display: grid; gap: 7px; }
.lu-path { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 13.5px; font-weight: 600; color: var(--lu-gold-1); font-variant-numeric: tabular-nums; }
.lu-path .lu-icon { width: 16px; height: 16px; }
.lu-path.is-owned { color: var(--lu-gold-3); }
.lu-path.is-deal { color: var(--lu-deal); }
.lu-path.is-shard { color: var(--lu-shard); }
.lu-path.is-muted { color: var(--lu-grey-1); font-weight: 500; }
.lu-path-note { color: var(--lu-grey-1); font-weight: 500; }

.lu-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }

/* wishlist rows */

.lu-rows { list-style: none; margin: 0; padding: 0; max-width: 920px; border-top: 1px solid rgba(70, 55, 20, 0.8); }

.lu-row {
  position: relative;
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr) auto 36px;
  align-items: center;
  gap: 18px;
  padding: 10px 6px 10px 0;
  border-bottom: 1px solid rgba(70, 55, 20, 0.8);
  transition: background 160ms;
}
.lu-row:hover { background: rgba(200, 170, 110, 0.05); }
.lu-row-hit { position: absolute; inset: 0; z-index: 1; padding: 0; background: none; border: 0; cursor: pointer; }
.lu-row-art { width: 56px; height: 56px; object-fit: cover; border: 1px solid var(--lu-gold-5); filter: saturate(0.7); }
.lu-row.has-deal .lu-row-art { border-color: var(--lu-deal); filter: none; }
.lu-row-name { font-size: 14px; font-weight: 600; color: var(--lu-gold-1); }
.lu-row-why { margin-top: 2px; font-size: 12px; color: var(--lu-grey-1); }
.lu-row-why.is-deal { color: var(--lu-deal); }
.lu-row-why.is-shard { color: var(--lu-shard); }
.lu-row-price { display: flex; align-items: baseline; gap: 8px; }

.lu-group + .lu-group { margin-top: 34px; }
.lu-group-title {
  margin: 0 0 14px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lu-gold-2);
}

.lu-empty { max-width: 52ch; margin: 18px 0 0; font-size: 14px; line-height: 1.6; color: var(--lu-grey-1); }
.lu-empty-small { margin: 12px 14px; font-size: 12px; color: var(--lu-grey-1); }

/* settings */

.lu-settings {
  position: absolute;
  top: 60px;
  right: 14px;
  z-index: 3;
  width: 360px;
  max-height: calc(100% - 76px);
  overflow-y: auto;
  padding: 6px 0;
  background: var(--lu-ground);
  border: 1px solid var(--lu-gold-4);
  box-shadow: 0 22px 40px -16px rgba(0, 0, 0, 0.95);
  animation: lu-card-in 220ms var(--lu-ease) both;
}
.lu-setting { gap: 12px; padding: 10px 16px; align-items: flex-start; }
.lu-setting:hover { background: rgba(200, 170, 110, 0.05); }
.lu-setting .lu-toggle-box { margin-top: 2px; }
.lu-setting-text { display: grid; gap: 2px; font-size: 13px; font-weight: 600; color: var(--lu-gold-1); }
.lu-setting-text small { font-size: 12px; font-weight: 400; color: var(--lu-grey-1); }
.lu-setting-field { justify-content: space-between; border-top: 1px solid rgba(70, 55, 20, 0.8); margin-top: 4px; padding-top: 12px; }
.lu-number {
  width: 72px;
  height: 30px;
  padding: 0 8px;
  font: inherit;
  color: var(--lu-gold-1);
  background: var(--lu-iron);
  border: 1px solid var(--lu-gold-5);
  outline: 0;
  font-variant-numeric: tabular-nums;
}
.lu-number:focus { border-color: var(--lu-accent); }

/* loading */

.lu-skeleton {
  background: linear-gradient(90deg, rgba(30, 35, 40, 0.7) 0%, rgba(60, 60, 65, 0.6) 50%, rgba(30, 35, 40, 0.7) 100%);
  background-size: 200% 100%;
  animation: lu-shimmer 1.4s linear infinite;
}
.lu-skeleton-rail { margin: 14px; flex: 1; }
.lu-skeleton-title { width: 240px; height: 34px; margin-bottom: 26px; }
.lu-skeleton-card { aspect-ratio: 308 / 560; }
@keyframes lu-shimmer { to { background-position: -200% 0; } }

/* scrollbars */

#lu-vault ::-webkit-scrollbar { width: 8px; height: 8px; }
#lu-vault ::-webkit-scrollbar-track { background: transparent; }
#lu-vault ::-webkit-scrollbar-thumb { background: var(--lu-gold-5); border: 2px solid transparent; background-clip: padding-box; }
#lu-vault ::-webkit-scrollbar-thumb:hover { background: var(--lu-gold-4); background-clip: padding-box; }

@media (min-width: 1500px) {
  .lu-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
  .lu-hero-name { font-size: 52px; }
}

@media (prefers-reduced-motion: reduce) {
  #lu-vault, .lu-card, .lu-detail, .lu-settings, .lu-cs-col, .lu-mu-line { animation: none; }
  .lu-motion .lu-stage-layer.is-front img, .lu-motion .lu-stage-layer.is-front video { animation: none; }
  .lu-stage-drift { transition: none; transform: none; }
}

/* ---------------- film room ---------------- */

:root { --lu-loss: #e84057; --lu-ghost: #cdfafa; }

.lu-film { grid-template-columns: 236px minmax(0, 1fr); }

.lu-film-tabs { margin: 14px 14px 8px; }
.lu-film-tabs .lu-seg { display: flex; }
.lu-film-tabs .lu-seg-btn { flex: 1; }

.lu-game .lu-champ-name { display: grid; line-height: 1.2; }
.lu-game .lu-champ-name small { font-size: 11px; font-weight: 500; color: var(--lu-grey-1); }
.lu-win { color: var(--lu-deal); }
.lu-loss { color: var(--lu-loss); }
.lu-game { height: 46px; }

.lu-film-main {
  display: grid;
  grid-template-columns: var(--lu-map, auto) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr) 108px;
  gap: 18px 30px;
  height: 100%;
  min-height: 0;
  padding: 22px 30px 18px;
}
.lu-film-main.is-deaths { grid-template-rows: minmax(0, 1fr); }

.lu-map {
  position: relative;
  height: 100%;
  width: var(--lu-map, auto);
  aspect-ratio: 1;
  overflow: hidden;
  background: var(--lu-ground);
  border: 1px solid var(--lu-gold-5);
}
.lu-map-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; user-select: none; }
.lu-map.is-vector .lu-map-img { display: none; }
.lu-map-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.lu-vector { display: none; fill: none; stroke: #32281e; stroke-width: 34; stroke-linecap: square; }
.lu-map.is-vector .lu-vector { display: block; }
.lu-vector-river { stroke: #0a1c2a; stroke-width: 60; }

.lu-route-line { fill: none; stroke: var(--lu-accent); stroke-width: 2.5; stroke-opacity: 0.5; stroke-linejoin: round; }
.lu-route-dot { fill: var(--lu-accent); stroke: var(--lu-ground); stroke-width: 2.5; }
.lu-ghost-line { fill: none; stroke: var(--lu-ghost); stroke-width: 3; stroke-dasharray: 10 9; stroke-opacity: 0.75; }
.lu-ghost-dot { fill: var(--lu-ground); stroke: var(--lu-ghost); stroke-width: 3; }

.lu-death { cursor: pointer; }
.lu-death-hit { fill: rgba(1, 10, 19, 0.7); stroke: var(--lu-loss); stroke-width: 2.5; transition: fill 160ms; }
.lu-death-x { stroke: var(--lu-loss); stroke-width: 5; stroke-linecap: square; }
.lu-death:hover .lu-death-hit { fill: rgba(232, 64, 87, 0.25); }
.lu-death.is-on .lu-death-hit { fill: var(--lu-loss); }
.lu-death.is-on .lu-death-x { stroke: var(--lu-gold-1); }
.lu-death-t {
  font: 700 26px var(--lu-body);
  fill: var(--lu-gold-1);
  paint-order: stroke;
  stroke: var(--lu-ground);
  stroke-width: 7px;
  stroke-linejoin: round;
}

.lu-snap rect { fill: var(--lu-ground); stroke-width: 4; }
.lu-snap-ally { stroke: var(--lu-deal); }
.lu-snap-enemy { stroke: var(--lu-loss); }

.lu-map { --lu-heat: #ff6a3d; }
.lu-heat { mix-blend-mode: screen; }
.lu-heat-dot { fill: var(--lu-gold-1); fill-opacity: 0.55; }

.lu-film-story { min-height: 0; overflow-y: auto; padding-right: 6px; }

.lu-film-head { margin-bottom: 16px; }
.lu-film-result {
  margin: 0;
  font-family: var(--lu-display);
  font-size: 34px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--lu-loss);
}
.lu-film-result.is-win { color: var(--lu-deal); }
.is-deaths .lu-film-result, .lu-film-story > .lu-film-head .lu-film-result:not(.is-win):only-child { color: var(--lu-gold-1); }
.lu-film-meta { margin: 9px 0 0; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--lu-gold-2); }
.lu-film-kda { margin: 6px 0 0; font-size: 15px; font-weight: 600; color: var(--lu-gold-1); font-variant-numeric: tabular-nums; }
.lu-film-lane { margin: 0 0 14px; max-width: 46ch; font-size: 14px; line-height: 1.55; color: var(--lu-gold-1); }
.lu-ghost-toggle { margin: 4px 0 8px; text-transform: none; letter-spacing: 0; font-size: 13px; }
.lu-film-ghost { margin: 0 0 14px 24px; font-size: 13.5px; color: var(--lu-ghost); }

.lu-drows { display: grid; border-top: 1px solid rgba(70, 55, 20, 0.8); }
.lu-drow {
  display: grid;
  grid-template-columns: 46px 28px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 6px 8px 6px 4px;
  text-align: left;
  color: var(--lu-gold-1);
  background: none;
  border: 0;
  border-bottom: 1px solid rgba(70, 55, 20, 0.8);
  cursor: pointer;
  transition: background 160ms;
}
.lu-drow:hover { background: rgba(200, 170, 110, 0.06); }
.lu-drow.is-on { background: rgba(232, 64, 87, 0.12); }
.lu-drow:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: -2px; }
.lu-drow-t { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--lu-gold-2); }
.lu-drow-icon { width: 28px; height: 28px; border: 1px solid var(--lu-loss); }
.lu-drow-text { display: grid; font-size: 13px; font-weight: 600; }
.lu-drow-text small { font-size: 12px; font-weight: 400; color: var(--lu-grey-1); }
.lu-drow-odds { font-size: 11px; font-weight: 700; letter-spacing: 0.04em; color: var(--lu-loss); }

.lu-film-filters { display: grid; gap: 8px; margin-bottom: 20px; justify-items: start; }
.lu-film-insights p { margin: 0 0 14px; max-width: 44ch; font-size: 16px; line-height: 1.5; color: var(--lu-gold-1); text-wrap: pretty; }
.lu-film-insights p:first-child { font-family: var(--lu-display); font-size: 20px; line-height: 1.35; }

.lu-seg { display: inline-flex; border: 1px solid var(--lu-gold-5); }
.lu-seg-btn {
  height: 28px;
  padding: 0 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--lu-grey-1);
  background: none;
  border: 0;
  cursor: pointer;
  white-space: nowrap;
  transition: color 160ms, background 160ms;
}
.lu-seg-btn + .lu-seg-btn { border-left: 1px solid var(--lu-gold-5); }
.lu-seg-btn:hover { color: var(--lu-gold-1); }
.lu-seg-btn.is-on { color: var(--lu-gold-1); background: color-mix(in srgb, var(--lu-accent) 18%, transparent); }
.lu-seg-btn:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: -2px; }

.lu-strip { grid-column: 1 / -1; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 6px; min-height: 0; }
.lu-strip.is-empty { align-content: center; }
.lu-strip-head { display: flex; justify-content: space-between; align-items: baseline; }
.lu-strip-label { font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--lu-gold-2); }
.lu-strip.is-empty .lu-strip-label { text-transform: none; letter-spacing: 0; font-weight: 500; font-size: 13px; color: var(--lu-grey-1); }
.lu-strip-legend { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; color: var(--lu-grey-1); }
.lu-strip-legend i { display: inline-block; width: 10px; height: 10px; margin-left: 8px; }
.lu-strip-legend i.is-up { background: color-mix(in srgb, var(--lu-deal) 55%, transparent); }
.lu-strip-legend i.is-down { background: color-mix(in srgb, var(--lu-loss) 55%, transparent); }
.lu-strip-chart { position: relative; min-height: 0; border-top: 1px solid rgba(70, 55, 20, 0.6); border-bottom: 1px solid rgba(70, 55, 20, 0.6); }
.lu-strip-svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.lu-strip-up { fill: var(--lu-deal); fill-opacity: 0.28; }
.lu-strip-down { fill: var(--lu-loss); fill-opacity: 0.26; }
.lu-strip-zero { stroke: var(--lu-gold-4); stroke-width: 1; vector-effect: non-scaling-stroke; }
.lu-strip-line { fill: none; stroke: var(--lu-gold-1); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
.lu-strip-ticks span { position: absolute; bottom: -16px; transform: translateX(-50%); font-size: 10px; color: var(--lu-grey-2); font-variant-numeric: tabular-nums; }

#lu-postgame {
  position: fixed;
  left: 14px;
  bottom: 14px;
  z-index: 2147483000;
  display: flex;
  align-items: stretch;
  background: rgba(1, 10, 19, 0.94);
  border: 1px solid var(--lu-gold-4);
  box-shadow: 0 16px 30px -14px rgba(0, 0, 0, 0.9);
  animation: lu-card-in 320ms var(--lu-ease) both;
}
.lu-postgame-open {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  color: var(--lu-gold-1);
  text-align: left;
  background: none;
  border: 0;
  cursor: pointer;
}
.lu-postgame-open .lu-mark { color: var(--lu-accent); width: 24px; height: 24px; }
.lu-postgame-open b { display: block; font-family: var(--lu-display); font-size: 15px; letter-spacing: 0.08em; text-transform: uppercase; }
.lu-postgame-open small { display: block; margin-top: 2px; font-size: 12px; color: var(--lu-grey-1); }
.lu-postgame-open:hover b { color: var(--lu-gold-1); }
.lu-postgame-open:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: -2px; }
#lu-postgame .lu-iconbtn { height: auto; border-left: 1px solid rgba(70, 55, 20, 0.8); }

/* ---------------- champ select insight cards ---------------- */

.lu-mu-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 0;
  color: inherit;
  text-align: left;
  background: none;
  border: 0;
  cursor: pointer;
}
.lu-mu-head .lu-card-name { font-size: 13px; }
.lu-mu-head:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: 3px; }
.lu-mu-record { flex: none; font-size: 12px; font-weight: 600; color: var(--lu-gold-2); font-variant-numeric: tabular-nums; }
.lu-mu-lines { display: grid; gap: 1px; margin: 4px 0 0; padding: 0; list-style: none; }
.lu-mu-line {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto 30px 8px;
  gap: 8px;
  align-items: center;
  height: 25px;
  font-size: 12px;
  color: var(--lu-grey-1);
  animation: lu-row-in 420ms var(--lu-ease) both;
}
.lu-mu-line:nth-child(2) { animation-delay: 60ms; }
.lu-mu-line:nth-child(3) { animation-delay: 120ms; }
@keyframes lu-row-in { from { opacity: 0; transform: translate3d(8px, 0, 0); } to { opacity: 1; transform: none; } }
.lu-mu-line img { width: 22px; height: 22px; border: 1px solid rgba(232, 64, 87, 0.55); }
.lu-mu-name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 700; color: var(--lu-gold-1); }
.lu-mu-line.is-thin { opacity: 0.7; }
.lu-mu-score { justify-self: end; font-size: 11px; font-weight: 700; color: var(--lu-gold-2); text-align: right; font-variant-numeric: tabular-nums; }
.lu-mu-threat { width: 6px; height: 6px; justify-self: center; background: var(--lu-lose); transform: rotate(45deg); box-shadow: 0 0 6px rgba(232, 64, 87, 0.7); }

/* Win/loss pips: one per game, the client's victory and defeat colours. */
.lu-pips { display: inline-flex; gap: 2px; }
.lu-pips i { width: 4px; height: 10px; background: rgba(232, 64, 87, 0.35); border: 1px solid rgba(232, 64, 87, 0.7); }
.lu-pips i.is-w { background: var(--lu-win); border-color: var(--lu-win); box-shadow: 0 0 4px rgba(10, 203, 230, 0.45); }

/* Runes from your best game: keystone art, label, the game it came from. */
.lu-runes {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  margin-top: 4px;
  padding: 3px 8px 3px 4px;
  color: var(--lu-gold-2);
  text-align: left;
  background: linear-gradient(90deg, rgba(200, 170, 110, 0.12), rgba(200, 170, 110, 0.02));
  border: 1px solid rgba(120, 90, 40, 0.7);
  cursor: pointer;
  transition: border-color 160ms, background 160ms, color 160ms;
}
.lu-runes:hover { color: var(--lu-gold-1); border-color: var(--lu-gold-3); background: linear-gradient(90deg, rgba(200, 170, 110, 0.2), rgba(200, 170, 110, 0.04)); }
.lu-runes:disabled { opacity: 0.6; cursor: progress; }
.lu-runes:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: 1px; }
.lu-runes.is-done { border-color: var(--lu-deal); color: var(--lu-gold-1); }
.lu-runes-art { position: relative; flex: none; width: 28px; height: 28px; }
.lu-runes-key { width: 28px; height: 28px; filter: drop-shadow(0 0 4px rgba(200, 170, 110, 0.45)); }
.lu-runes-sub { position: absolute; right: -3px; bottom: -2px; width: 14px; height: 14px; padding: 1px; background: var(--lu-ground); border: 1px solid var(--lu-gold-4); border-radius: 50%; }
.lu-runes-text { display: grid; min-width: 0; }
.lu-runes-text b { font-size: 10.5px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
.lu-runes-text small { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 11px; color: var(--lu-grey-1); }
.lu-runes.is-done .lu-runes-text b { color: var(--lu-deal); }
/* With the skin row on top, two opponents keep the slot from scrolling. */
.lu-cs-cards:has(> .lu-skincard:not(.is-quiet)) .lu-mu-line:nth-child(n + 2) { display: none; }

.lu-pick .lu-card-name { font-size: 16px; }
.lu-pick-list { display: grid; gap: 2px; margin: 10px 0 0; padding: 0; list-style: none; }
.lu-pick-row {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  width: 100%;
  padding: 7px 6px;
  color: var(--lu-gold-1);
  text-align: left;
  background: none;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background 160ms, border-color 160ms;
}
.lu-pick-row img { width: 34px; height: 34px; border: 1px solid var(--lu-gold-4); }
.lu-pick-row:hover { background: rgba(200, 170, 110, 0.07); border-color: var(--lu-gold-5); }
.lu-pick-row.is-on { border-color: var(--lu-accent); background: color-mix(in srgb, var(--lu-accent) 12%, transparent); }
.lu-pick-row:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: 1px; }
.lu-pick-text { display: grid; gap: 2px; }
.lu-pick-text b { font-size: 13px; }
.lu-pick-text small { font-size: 12px; line-height: 1.35; color: var(--lu-grey-1); }
.lu-card button, .lu-cs-col button { font-family: inherit; }

.lu-settings-title { margin: 10px 16px 2px; padding-top: 12px; border-top: 1px solid rgba(70, 55, 20, 0.8); font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--lu-gold-2); }
.lu-setting-sub { border-top: 0; margin-top: 0; padding-top: 4px; padding-left: 43px; gap: 8px; }
.lu-setting-field .lu-btn-quiet { flex: none; }
.lu-select {
  flex: none;
  height: 30px;
  padding: 0 8px;
  font: inherit;
  font-size: 12px;
  color: var(--lu-gold-1);
  background: var(--lu-iron);
  border: 1px solid var(--lu-gold-5);
  outline: 0;
  cursor: pointer;
}
.lu-select:focus-visible { border-color: var(--lu-accent); }

/* ---------------- tilt guard ---------------- */

#lu-tilt {
  position: fixed;
  inset: 0;
  z-index: 2147483002;
  display: grid;
  place-items: center;
  background: rgba(1, 10, 19, 0.82);
  backdrop-filter: blur(6px) saturate(0.6);
  animation: lu-vault-in 240ms var(--lu-ease) both;
  font-family: var(--lu-body);
}
.lu-tilt-panel {
  width: min(460px, calc(100% - 48px));
  padding: 30px 34px 24px;
  color: var(--lu-gold-1);
  background: linear-gradient(180deg, #0a1428, #010a13);
  border: 1px solid var(--lu-gold-4);
  box-shadow: 0 30px 60px -24px rgba(0, 0, 0, 0.95);
}
.lu-tilt-mark { color: var(--lu-gold-3); }
.lu-tilt-mark .lu-mark { width: 30px; height: 30px; }
.lu-tilt-title { margin: 16px 0 0; font-family: var(--lu-display); font-size: 28px; font-weight: 700; line-height: 1.1; letter-spacing: 0.03em; text-transform: uppercase; }
.lu-tilt-text { margin: 12px 0 0; font-size: 15px; line-height: 1.55; }
.lu-tilt-timer { font-weight: 700; color: var(--lu-gold-3); font-variant-numeric: tabular-nums; }
.lu-tilt-stat { margin: 10px 0 0; font-size: 14px; line-height: 1.55; color: var(--lu-grey-1); }
.lu-tilt-foot { margin: 18px 0 0; font-size: 12px; color: var(--lu-grey-2); }
#lu-tilt .lu-btn:focus-visible { outline: 2px solid var(--lu-gold-3); outline-offset: 2px; }
#lu-launcher[hidden] { display: none !important; }

/* ---------------- mode selector tweaks ---------------- */

.lu-ms-hidden { display: none !important; }

.lu-ms-edit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: center;
  height: 26px;
  margin-left: auto;
  margin-right: 12px;
  padding: 0 10px;
  font-family: var(--lu-body);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lu-gold-2);
  background: rgba(1, 10, 19, 0.6);
  border: 1px solid var(--lu-gold-5);
  cursor: pointer;
  user-select: none;
  transition: color 160ms, border-color 160ms;
}
.lu-ms-edit .lu-mark { width: 12px; height: 12px; color: var(--lu-accent); }
.lu-ms-edit small { min-width: 16px; padding: 1px 4px; font-size: 10px; text-align: center; color: var(--lu-ground); background: var(--lu-gold-3); }
.lu-ms-edit:hover { color: var(--lu-gold-1); border-color: var(--lu-gold-3); }
.lu-ms-edit.is-on { color: var(--lu-ground); background: var(--lu-deal); border-color: var(--lu-deal); }
.lu-ms-edit.is-on .lu-mark { color: var(--lu-ground); }
.lu-ms-edit:focus-visible { outline: 2px solid var(--lu-accent); outline-offset: 2px; }

.lu-ms-editing .parties-game-navs-item,
.lu-ms-editing .game-type-card,
.lu-ms-editing .parties-game-type-card-category-div { position: relative; }
/* Hidden while customizing: the content fades, the eye stays bright. */
.lu-ms-off > :not(.lu-ms-chip) { opacity: 0.3; filter: grayscale(1); }
.parties-game-navs-item.lu-ms-off { color: var(--lu-grey-2) !important; text-decoration: line-through; }

.lu-ms-chip {
  position: absolute;
  top: 4px;
  right: 4px;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  color: var(--lu-gold-1);
  background: rgba(1, 10, 19, 0.9);
  border: 1px solid var(--lu-gold-4);
  box-shadow: 0 0 0 1px rgba(1, 10, 19, 0.6);
  cursor: pointer;
  animation: lu-chip-in 220ms var(--lu-ease) both;
}
.lu-ms-chip .lu-icon { width: 15px; height: 15px; }
.lu-ms-chip:hover { border-color: var(--lu-gold-2); }
.lu-ms-chip.is-off { color: var(--lu-lose); border-color: var(--lu-lose); }
/* Tabs have a fixed width in the client: the eye sits centred below the label. */
.parties-game-navs-item .lu-ms-chip { top: calc(100% - 2px); right: auto; left: 50%; width: 20px; height: 20px; margin-left: -10px; }
.lu-ms-packed { justify-content: flex-start !important; }
.lu-ms-packed > .game-type-card { margin-right: 36px !important; }
.parties-game-type-card-category-div .lu-ms-chip { top: 50%; right: 6px; margin-top: -12px; }
@keyframes lu-chip-in { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: none; } }

/* ---------------- game analysis ---------------- */

.lu-cs-team {
  text-transform: uppercase;
  height: 18px;
  padding: 0 7px;
  font: inherit;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--lu-gold-2);
  background: none;
  border: 1px solid var(--lu-gold-5);
  cursor: pointer;
}
.lu-cs-team:hover { color: var(--lu-gold-1); border-color: var(--lu-gold-3); }

#lu-players {
  position: fixed;
  inset: 0;
  z-index: 2147483001;
  display: grid;
  place-items: center;
  font-family: var(--lu-body);
  color: var(--lu-gold-1);
  background: rgba(1, 10, 19, 0.78);
  backdrop-filter: blur(6px) saturate(0.7);
  animation: lu-vault-in 240ms var(--lu-ease) both;
}
.lu-pl-panel {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  width: min(1180px, calc(100% - 40px));
  max-height: calc(100% - 40px);
  background: linear-gradient(180deg, #0a1428, var(--lu-ground) 70%);
  border: 1px solid var(--lu-gold-5);
  box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.9);
}
.lu-pl-head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px 12px 22px;
  border-bottom: 1px solid rgba(120, 90, 40, 0.5);
}
.lu-pl-head > .lu-mark { width: 22px; height: 22px; color: var(--lu-accent); }
.lu-pl-head > div { flex: 1; }
.lu-pl-head h2 { margin: 0; font-family: var(--lu-display); font-size: 22px; letter-spacing: 0.04em; text-transform: uppercase; }
.lu-pl-meta { margin: 2px 0 0; font-size: 12px; color: var(--lu-grey-1); }
.lu-pl-body { display: grid; grid-template-columns: 1fr 1fr; gap: 0; min-height: 0; overflow-y: auto; }
.lu-pl-team { padding: 14px 18px 18px; }
.lu-pl-team + .lu-pl-team { border-left: 1px solid rgba(120, 90, 40, 0.35); }
.lu-pl-team h3 { margin: 0 0 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; }
.lu-pl-team.is-ally h3 { color: var(--lu-win); }
.lu-pl-team.is-enemy h3 { color: var(--lu-lose); }
.lu-pl-list { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.lu-pl-note { align-self: center; padding: 24px; font-size: 13px; color: var(--lu-grey-1); }

.lu-pl-row {
  position: relative;
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr) 104px 232px;
  grid-template-rows: auto auto;
  column-gap: 12px;
  row-gap: 3px;
  align-items: center;
  padding: 8px 10px 8px 12px;
  background: linear-gradient(90deg, rgba(30, 35, 40, 0.55), rgba(30, 35, 40, 0.15));
  border: 1px solid rgba(70, 55, 20, 0.45);
  animation: lu-row-in 380ms var(--lu-ease) both;
}
.lu-pl-row.is-me { border-color: var(--lu-gold-4); background: linear-gradient(90deg, rgba(200, 170, 110, 0.12), rgba(30, 35, 40, 0.15)); }
.lu-pl-row.is-grouped::before { content: ""; position: absolute; left: -1px; top: -1px; bottom: -1px; width: 3px; background: var(--lu-group); box-shadow: 0 0 8px var(--lu-group); }
.lu-pl-row.is-loading { opacity: 0.6; }
.lu-pl-champ { grid-row: 1 / span 2; width: 46px; height: 46px; border: 1px solid var(--lu-gold-4); }
.lu-pl-who { grid-column: 2; min-width: 0; }
.lu-pl-who b { display: block; overflow: hidden; font-size: 14px; white-space: nowrap; text-overflow: ellipsis; }
.lu-pl-who b small { margin-left: 3px; font-size: 11px; font-weight: 400; color: var(--lu-grey-2); }
.lu-pl-sub { display: flex; gap: 8px; align-items: center; font-size: 11.5px; color: var(--lu-grey-1); }
.lu-pl-group { padding: 0 5px; font-size: 10px; font-style: normal; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--lu-ground); background: var(--lu-group); }
.lu-pl-rank { grid-column: 3; grid-row: 1 / span 2; display: grid; font-family: var(--lu-display); font-size: 13px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
.lu-pl-rank small { font-family: var(--lu-body); font-size: 11px; font-weight: 400; letter-spacing: 0; text-transform: none; color: var(--lu-grey-1); }
.lu-pl-rank.is-none { color: var(--lu-grey-2); }
.tier-iron { color: #8c7f78; } .tier-bronze { color: #b2734b; } .tier-silver { color: #a9b4be; } .tier-gold { color: #e0b75a; }
.tier-platinum { color: #3fb8a9; } .tier-emerald { color: #2ec27e; } .tier-diamond { color: #6d8bf2; } .tier-master { color: #c36cf0; }
.tier-grandmaster { color: #ef5a5a; } .tier-challenger { color: #f4c874; }
.lu-pl-form { grid-column: 4; grid-row: 1; display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.lu-pl-form.is-empty { grid-row: 1 / span 2; font-size: 11px; color: var(--lu-grey-2); }
.lu-pips-10 i { width: 5px; }
.lu-pl-wr { display: grid; justify-items: end; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
.lu-pl-wr small { font-size: 10px; font-weight: 400; color: var(--lu-grey-1); }
.lu-pl-facts { grid-column: 4; grid-row: 2; display: flex; justify-content: flex-end; gap: 10px; overflow: hidden; font-size: 11px; color: var(--lu-grey-1); white-space: nowrap; }
.lu-pl-facts b { color: var(--lu-gold-1); }
.is-hot { color: var(--lu-win) !important; }
.is-cold { color: var(--lu-lose) !important; }
.lu-pl-facts .is-hot, .lu-pl-facts .is-cold { font-weight: 700; }
@media (prefers-reduced-motion: reduce) { #lu-players, .lu-pl-row { animation: none; } }
`;

// src/lcu.js
var log = (...a) => console.log("%c[Lumen]", "color:#c8aa6e", ...a);
var warn = (...a) => console.warn("[Lumen]", ...a);
async function get(path, fallback = null) {
  try {
    const res = await fetch(path, { headers: { Accept: "application/json" } });
    if (!res.ok) return fallback;
    const text = await res.text();
    return text ? JSON.parse(text) : fallback;
  } catch (e) {
    warn("GET failed", path, e);
    return fallback;
  }
}
async function send(method, path, body2) {
  try {
    const res = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: body2 === void 0 ? void 0 : JSON.stringify(body2)
    });
    return res.ok;
  } catch (e) {
    warn(method, "failed", path, e);
    return false;
  }
}
var socket = null;
var pending = [];
function bindSocket(s2) {
  socket = s2;
  while (pending.length) {
    const [uri, fn] = pending.shift();
    socket.observe(uri, fn);
  }
}
function observe(uri, fn) {
  const wrapped = (event) => {
    try {
      fn(event && "data" in event ? event.data : event, event);
    } catch (e) {
      warn("observer error", uri, e);
    }
  };
  if (socket) socket.observe(uri, wrapped);
  else pending.push([uri, wrapped]);
}

// src/i18n.js
var lang = "en";
var DE = {
  // champ select panel
  "Lumen picks": "Lumen-Picks",
  "Show Lumen": "Lumen einblenden",
  "Hide Lumen": "Lumen ausblenden",
  "Show or hide Lumen cards": "Lumen-Karten ein- oder ausblenden",
  "Drag to move. Double-click to reset.": "Ziehen zum Verschieben. Doppelklick setzt zur\xFCck.",
  "Your {champ}": "Mit {champ}",
  "{w} wins in {g}": "{w} Siege in {g}",
  "{w} win in {g}": "{w} Sieg in {g}",
  "No recent games": "Keine Spiele zuletzt",
  "{w} of {g} won": "{w} von {g} gewonnen",
  "on any champion": "gesamt",
  "killed you {n}x": "hat dich {n}x get\xF6tet",
  "early": "fr\xFCh",
  "Against {enemy}": "Gegen {enemy}",
  "Against {enemy} on any champion": "Gegen {enemy} mit jedem Champion",
  "{w} wins in {g} games.": "{w} Siege in {g} Spielen.",
  "{w} win in {g} games.": "{w} Sieg in {g} Spielen.",
  "Killed you {n} times.": "Hat dich {n}-mal get\xF6tet.",
  "Killed you {n} times, mostly before 10 minutes.": "Hat dich {n}-mal get\xF6tet, meist vor Minute 10.",
  "Few games against these enemies so far.": "Bisher wenige Spiele gegen diese Gegner.",
  "Not enough games against these enemies yet.": "Noch zu wenige Spiele gegen diese Gegner.",
  "Enemy picks show up here once they lock in.": "Gegner erscheinen hier, sobald sie gew\xE4hlt haben.",
  "Use best-game runes": "Runen aus bestem Spiel",
  "Runes set": "Runen gesetzt",
  "Copy the runes from your best {champ} game into a Lumen page": "\xDCbernimmt die Runen aus deinem besten {champ}-Spiel in eine Lumen-Seite",
  "Runes from your best {champ} game are set.": "Runen aus deinem besten {champ}-Spiel sind gesetzt.",
  "That game has no complete rune data.": "Zu diesem Spiel fehlen vollst\xE4ndige Runendaten.",
  "The client did not return your rune pages. Try again in a moment.": "Der Client hat deine Runenseiten nicht geliefert. Versuch es gleich noch einmal.",
  "The client did not accept the rune page.": "Der Client hat die Runenseite nicht angenommen.",
  "All rune pages are in use. Delete one, or rename one so it starts with \u201CLumen:\u201D, and Lumen will use it.": "Alle Runenseiten sind belegt. L\xF6sch eine oder benenne eine so um, dass sie mit \u201ELumen:\u201C beginnt, dann nutzt Lumen sie.",
  "Picks for this draft": "Picks f\xFCr diesen Draft",
  "Hover {champ} (does not lock in)": "{champ} anzeigen (ohne festzulegen)",
  "Click to hover. Locking in stays your call.": "Klick zeigt den Champion an. Festlegen bleibst du.",
  "You won {w} of {g} against {enemy}.": "Gegen {enemy} {w} von {g} gewonnen.",
  "Your team has no magic damage yet.": "Dein Team hat noch keinen magischen Schaden.",
  "Your team has no physical damage yet.": "Dein Team hat noch keinen physischen Schaden.",
  "Your team has no frontline yet.": "Dein Team hat noch keine Frontline.",
  // skin row
  "Default": "Standard",
  "Owned": "Im Besitz",
  "{cost} RP in Your Shop": "{cost} RP in deinem Shop",
  "Legacy, not in store": "Legacy, nicht im Shop",
  "Not in store": "Nicht im Shop",
  "Shard in loot": "Splitter in der Beute",
  "Add to wishlist": "Auf die Wunschliste",
  "Remove from wishlist": "Von der Wunschliste nehmen",
  "Open in the Lumen Vault": "Im Lumen Vault \xF6ffnen",
  "Open this champion in the Lumen Vault": "Diesen Champion im Lumen Vault \xF6ffnen",
  "ends within the hour": "endet in unter einer Stunde",
  "{n} h left": "noch {n} Std.",
  "{n} days left": "noch {n} Tage",
  // launcher and toasts
  "Open Lumen Vault (Ctrl+Shift+L)": "Lumen Vault \xF6ffnen (Strg+Umschalt+L)",
  "Lumen  \xB7  Ctrl+Shift+L": "Lumen  \xB7  Strg+Umschalt+L",
  "Lumen: open Vault": "Lumen: Vault \xF6ffnen",
  "Lumen: wishlist": "Lumen: Wunschliste",
  "Lumen: deals": "Lumen: Angebote",
  "{skin} from your wishlist is {cost} RP in Your Shop.": "{skin} von deiner Wunschliste kostet {cost} RP in deinem Shop.",
  "{skin} from your wishlist is {cost} RP this week.": "{skin} von deiner Wunschliste kostet diese Woche {cost} RP.",
  "1 more wishlisted skin is discounted.": "1 weiterer Skin von deiner Wunschliste ist reduziert.",
  "{n} more wishlisted skins are discounted.": "{n} weitere Skins von deiner Wunschliste sind reduziert.",
  // post-game
  "Your {n} deaths and your lane, on the map": "Deine {n} Tode und deine Lane auf der Karte",
  "This game on the map": "Dieses Spiel auf der Karte",
  "Dismiss": "Schlie\xDFen",
  // tilt guard
  "{n} losses in a row": "{n} Niederlagen in Folge",
  "Lumen paused this queue. Your break ends in ": "Lumen hat die Suche angehalten. Deine Pause endet in ",
  "After {n} losses in a row, your next game was a win {w} of {s} times.": "Nach {n} Niederlagen in Folge hast du das n\xE4chste Spiel {w} von {s} Mal gewonnen.",
  "Get up, drink something, look at something far away. The next game will still be there.": "Steh kurz auf, trink etwas, schau in die Ferne. Das n\xE4chste Spiel l\xE4uft dir nicht weg.",
  "Take the break": "Pause machen",
  "Queue anyway": "Trotzdem suchen",
  "You set this up in Lumen\u2019s settings. Turn it off there any time.": "Das hast du in den Lumen-Einstellungen eingerichtet. Dort kannst du es jederzeit ausschalten.",
  "{n} losses in a row. You are in a party, so Lumen leaves the queue alone. Your break would end in {left}.": "{n} Niederlagen in Folge. Du bist in einer Gruppe, also l\xE4sst Lumen die Suche laufen. Deine Pause w\xFCrde in {left} enden.",
  // vault
  "about \u20AC{v}": "etwa {v} \u20AC",
  "You have a shard. Upgrade for {n} orange essence, you have enough.": "Du hast einen Splitter. Aufwerten f\xFCr {n} Orange Essenz, du hast genug.",
  "You have a shard. Upgrade needs {n} orange essence, you have {have}.": "Du hast einen Splitter. Aufwerten braucht {n} Orange Essenz, du hast {have}.",
  "You have a shard of this skin in your loot.": "Du hast einen Splitter dieses Skins in deiner Beute.",
  "Legacy": "Legacy",
  "Remove {skin} from wishlist": "{skin} von der Wunschliste nehmen",
  "Add {skin} to wishlist": "{skin} auf die Wunschliste",
  "owned": "im Besitz",
  "not owned": "nicht im Besitz",
  "Your Shop": "Dein Shop",
  "Shard in your loot": "Splitter in deiner Beute",
  "{champ}, default": "{champ}, Standard",
  "{n} orange essence": "{n} Orange Essenz",
  "Collection": "Sammlung",
  "Wishlist": "Wunschliste",
  "Deals": "Angebote",
  "Film Room": "Film Room",
  "Settings": "Einstellungen",
  "Close Lumen": "Lumen schlie\xDFen",
  "Find a champion": "Champion suchen",
  "Champions": "Champions",
  "Has wishlisted skins": "Hat Skins auf der Wunschliste",
  "No champion matches \u201C{q}\u201D.": "Kein Champion passt zu \u201E{q}\u201C.",
  "Pick a champion on the left.": "W\xE4hl links einen Champion.",
  "{n} of {total} skins owned.": "{n} von {total} Skins im Besitz.",
  "{n} RP to complete": "{n} RP bis komplett",
  "Complete collection.": "Sammlung komplett.",
  "{n} on sale right now.": "{n} gerade im Angebot.",
  "You don\u2019t own a {champ} skin yet. Switch to \u201CNot owned\u201D to see what\u2019s out there.": "Du hast noch keinen {champ}-Skin. Wechsle zu \u201ENicht im Besitz\u201C, um alle zu sehen.",
  "You own every {champ} skin. Switch to \u201COwned\u201D to see them.": "Du hast jeden {champ}-Skin. Wechsle zu \u201EIm Besitz\u201C, um sie zu sehen.",
  "Show skins": "Skins zeigen",
  "Not owned": "Nicht im Besitz",
  "In your collection.": "In deiner Sammlung.",
  "Your Shop offer: {cost} RP instead of {was}.": "Angebot in deinem Shop: {cost} RP statt {was}.",
  "On sale: {cost} RP instead of {was}.": "Im Angebot: {cost} RP statt {was}.",
  "{cost} {cur} in the store": "{cost} {cur} im Shop",
  "Legacy skin, not in the store right now.": "Legacy-Skin, gerade nicht im Shop.",
  "Not in the store right now.": "Gerade nicht im Shop.",
  "Not in the store right now": "Gerade nicht im Shop",
  "On your wishlist": "Auf deiner Wunschliste",
  "{skin} is now your profile background.": "{skin} ist jetzt dein Profilhintergrund.",
  "The client did not accept the profile background. Try again from your profile.": "Der Client hat den Profilhintergrund nicht angenommen. Versuch es im Profil noch einmal.",
  "Use as profile background": "Als Profilhintergrund",
  "Back to skins": "Zur\xFCck zu den Skins",
  "{n} chromas": "{n} Chromas",
  "Nothing here yet. Tap the heart on any skin, in the Vault or in champ select, and Lumen tells you when it gets cheaper.": "Noch leer. Tipp auf das Herz bei einem Skin, im Vault oder in der Champion-Auswahl, und Lumen sagt dir, wenn er g\xFCnstiger wird.",
  "1 skin, {rp} RP at full price": "1 Skin, {rp} RP zum vollen Preis",
  "{n} skins, {rp} RP at full price": "{n} Skins, {rp} RP zum vollen Preis",
  "{rp} RP if you buy at today\u2019s prices.": "{rp} RP zu heutigen Preisen.",
  "Nothing on sale this week.": "Diese Woche nichts im Angebot.",
  "In Your Shop": "In deinem Shop",
  "On sale": "Im Angebot",
  "Full price": "Voller Preis",
  "Open {skin}": "{skin} \xF6ffnen",
  "The client reports no skin sales for you right now. Weekly sales usually change on Mondays.": "Der Client meldet gerade keine Skin-Angebote f\xFCr dich. Die Wochenangebote wechseln meist montags.",
  "{n} skins discounted for you.": "{n} Skins f\xFCr dich reduziert.",
  "The first ones end: {left}.": "Die ersten enden: {left}.",
  "From your wishlist": "Von deiner Wunschliste",
  "For champions you play": "F\xFCr Champions, die du spielst",
  "Everything else": "Alles andere",
  "Lumen settings": "Lumen-Einstellungen",
  "Reactive champ select": "Reaktive Champion-Auswahl",
  "Splash stage and skin card while you pick.": "Splash-B\xFChne und Skin-Zeile w\xE4hrend der Auswahl.",
  "Motion": "Bewegung",
  "Slow drift and parallax on the stage.": "Langsames Gleiten und Parallaxe auf der B\xFChne.",
  "Animated splashes": "Animierte Splashes",
  "Plays the client\u2019s video where a skin has one.": "Spielt das Video des Clients, wenn ein Skin eins hat.",
  "Deal alerts": "Angebots-Hinweise",
  "A notice when a wishlisted skin gets cheaper.": "Ein Hinweis, wenn ein Skin von der Wunschliste g\xFCnstiger wird.",
  "Lumen button": "Lumen-Button",
  "Ctrl+Shift+L always opens Lumen.": "Strg+Umschalt+L \xF6ffnet Lumen immer.",
  "Insights": "Insights",
  "Champ select cards": "Panel in der Champion-Auswahl",
  "Your matchup record and picks for the draft.": "Deine Matchup-Bilanz und Picks f\xFCr den Draft.",
  "Open Film Room after games": "Film Room nach Spielen \xF6ffnen",
  "Otherwise Lumen offers it with a button.": "Sonst bietet Lumen ihn mit einem Button an.",
  "A short break before the next queue after a losing streak. Solo queue only; in a party it just tells you.": "Eine kurze Pause vor der n\xE4chsten Suche nach einer Niederlagenserie. Nur solo; in einer Gruppe sagt Lumen es dir nur.",
  "Break after": "Pause nach",
  "Losses in a row, and how long the break lasts.": "Niederlagen in Folge und wie lange die Pause dauert.",
  "{n} losses": "{n} Niederlagen",
  "Games to keep": "Gespeicherte Spiele",
  "{n} saved on this PC. The client only shows your last 20 games, so Lumen keeps more as you play.": "{n} auf diesem PC gespeichert. Der Client zeigt nur deine letzten 20 Spiele, darum sammelt Lumen beim Spielen weiter.",
  "{n} saved on this PC.": "{n} auf diesem PC gespeichert.",
  "Lumen history": "Lumen-Verlauf",
  "Deletes Lumen\u2019s saved game summaries. Your match history in the client stays.": "L\xF6scht Lumens gespeicherte Spielzusammenfassungen. Dein Spielverlauf im Client bleibt.",
  "Clear": "L\xF6schen",
  "Euro per 1,000 RP": "Euro pro 1.000 RP",
  "Shows a price estimate. Leave at 0 to hide it.": "Zeigt eine Preissch\xE4tzung. Bei 0 ausgeblendet.",
  "Rare": "Selten",
  "Epic": "Episch",
  "Legendary": "Legend\xE4r",
  "Mythic": "Mythisch",
  "Ultimate": "Ultimativ",
  "Exalted": "Erhaben",
  "Transcendent": "Transzendent",
  // film room
  "in your base": "in deiner Basis",
  "in the enemy base": "in der gegnerischen Basis",
  "in the top-side river": "im oberen Fluss",
  "in the bot-side river": "im unteren Fluss",
  "in your jungle": "in deinem Dschungel",
  "in the enemy jungle": "im gegnerischen Dschungel",
  "in top lane": "auf der Toplane",
  "in mid lane": "auf der Midlane",
  "in bot lane": "auf der Botlane",
  "Most": "Die meisten",
  "Almost half": "Fast die H\xE4lfte",
  "Two in five": "Zwei von f\xFCnf",
  "About a third": "Etwa ein Drittel",
  "around minute {a}": "um Minute {a}",
  "between {a} and {b} minutes": "zwischen Minute {a} und {b}",
  "{share} of your deaths happen {where} {when}{many}.": "{share} deiner Tode passieren {where} {when}{many}.",
  ", usually against two or more": ", meist gegen zwei oder mehr",
  "In {n} of every 10 deaths you faced two or more enemies.": "Bei {n} von 10 Toden standest du zwei oder mehr Gegnern gegen\xFCber.",
  "Most of the time no teammate was close enough to help.": "Meist war kein Mitspieler nah genug, um zu helfen.",
  "in the laning phase, before minute 14": "in der Lanephase, vor Minute 14",
  "between minutes 14 and 25": "zwischen Minute 14 und 25",
  "after minute 25": "nach Minute 25",
  "Over half of your deaths come {span}.": "Mehr als die H\xE4lfte deiner Tode passiert {span}.",
  "You kept pace with your best game for the first 15 minutes.": "In den ersten 15 Minuten hast du mit deinem besten Spiel mitgehalten.",
  "At {clock} you were {n} CS behind your best game.": "Bei {clock} lagst du {n} CS hinter deinem besten Spiel.",
  "At {clock} you were {n} CS ahead of your best game.": "Bei {clock} lagst du {n} CS vor deinem besten Spiel.",
  "Unknown": "Unbekannt",
  "today": "heute",
  "yesterday": "gestern",
  "{n} days ago": "vor {n} Tagen",
  "ally": "Verb\xFCndeter",
  "enemy": "Gegner",
  "CS against your best game": "CS im Vergleich zu deinem besten Spiel",
  "Gold against {champ}": "Gold gegen {champ}",
  "ahead": "vorne",
  "behind": "hinten",
  "At 10:00 you were even with {name}.": "Bei 10:00 warst du gleichauf mit {name}.",
  "At 10:00 you were {n} gold ahead of {name}.": "Bei 10:00 lagst du {n} Gold vor {name}.",
  "At 10:00 you were {n} gold behind {name}.": "Bei 10:00 lagst du {n} Gold hinter {name}.",
  "You took the lead at {m}:00 and kept it.": "Ab {m}:00 lagst du vorne und bliebst es.",
  "{name} took the lead at {m}:00.": "{name} ging bei {m}:00 in F\xFChrung.",
  "one other": "ein weiterer",
  "two others": "zwei weitere",
  "three others": "drei weitere",
  "four others": "vier weitere",
  "{n} others": "{n} weitere",
  "{killer} and {count}": "{killer} und {count}",
  "alone": "allein",
  "No teammate nearby.": "Kein Mitspieler in der N\xE4he.",
  "Victory": "Sieg",
  "Defeat": "Niederlage",
  "Normal Draft": "Normal (Draft)",
  "Ranked Solo/Duo": "Solo/Duo (Rangliste)",
  "Normal Blind": "Normal (Blind)",
  "Ranked Flex": "Flex (Rangliste)",
  "Quickplay": "Schnelles Spiel",
  "Summoner's Rift": "Kluft der Beschw\xF6rer",
  "Compare with your best {champ} game": "Mit deinem besten {champ}-Spiel vergleichen",
  "Deaths": "Tode",
  "You did not die this game.": "Du bist in diesem Spiel nicht gestorben.",
  "Watch replay": "Replay ansehen",
  "Death Map": "Todeskarte",
  "{n} deaths in {g} games": "{n} Tode in {g} Spielen",
  "All champions": "Alle Champions",
  "Whole game": "Alles",
  "Laning": "Lane",
  "Mid game": "Mid",
  "Late": "Late",
  "Lumen needs at least 15 deaths to see a pattern. This selection has {n}.": "Lumen braucht mindestens 15 Tode f\xFCr ein Muster. Diese Auswahl hat {n}.",
  "Getting the replay ready.": "Replay wird vorbereitet.",
  "Jump to {t} for this death.": "Spring zu {t} f\xFCr diesen Tod.",
  "Jump to {t} for your first death.": "Spring zu {t} f\xFCr deinen ersten Tod.",
  "This replay is not available any more. Replays expire with each patch.": "Dieses Replay ist nicht mehr verf\xFCgbar. Replays verfallen mit jedem Patch.",
  "The client could not start the replay. Try again from Match History.": "Der Client konnte das Replay nicht starten. Versuch es \xFCber den Spielverlauf.",
  "Games": "Spiele",
  "Film Room view": "Film-Room-Ansicht",
  "Reading your last games. {done} of {total} done.": "Lese deine letzten Spiele. {done} von {total} fertig.",
  "Looking for your recent games.": "Suche deine letzten Spiele.",
  "Lumen could not read your match history right now. It tries again after your next game.": "Lumen konnte deinen Spielverlauf gerade nicht lesen. Nach deinem n\xE4chsten Spiel versucht es Lumen erneut.",
  "No Summoner's Rift games found yet. Play one and Lumen builds your Film Room from it.": "Noch keine Spiele auf der Kluft gefunden. Spiel eins, dann baut Lumen daraus deinen Film Room.",
  // mode selector
  "Customize": "Anpassen",
  "Done": "Fertig",
  "Hide": "Ausblenden",
  "Show again": "Wieder einblenden",
  "Finish customizing the mode selector": "Anpassen der Modusauswahl beenden",
  "Hide modes and queues you never play": "Modi und Warteschlangen ausblenden, die du nie spielst",
  "Mode selector": "Modusauswahl",
  "{n} items hidden. Customize them in the mode selector.": "{n} Eintr\xE4ge ausgeblendet. Anpassen direkt in der Modusauswahl.",
  "Nothing hidden. Use \u201CCustomize\u201D in the mode selector.": "Nichts ausgeblendet. Nutze \u201EAnpassen\u201C in der Modusauswahl.",
  "Show all": "Alles zeigen",
  // game analysis
  "Game analysis": "Spielanalyse",
  "Your team": "Dein Team",
  "Enemy team": "Gegnerteam",
  "Reading players\u2026": "Lese Spieler\u2026",
  "1 premade group": "1 Premade-Gruppe",
  "{n} premade groups": "{n} Premade-Gruppen",
  "No premades found": "Keine Premades gefunden",
  "Last 20 games per player": "Letzte 20 Spiele pro Spieler",
  "Close": "Schlie\xDFen",
  "Unranked": "Ohne Rang",
  "Player": "Spieler",
  "Premade {n}": "Premade {n}",
  "{w} of {g}": "{w} von {g}",
  "{n} wins in a row": "{n} Siege in Folge",
  "Enemy names stay hidden until the game loads. Lumen shows them then.": "Gegnernamen bleiben bis zum Ladebildschirm verborgen. Dann zeigt Lumen sie.",
  "Rank and recent form of every player once the game loads. In normal champ select only teammates the client shows by name; never in ranked champ select.": "Rang und Form aller Spieler, sobald das Spiel l\xE4dt. In normaler Champion-Auswahl nur Mitspieler, deren Namen der Client zeigt; nie in Ranglisten-Auswahl.",
  "Open it when a game starts": "Beim Spielstart \xF6ffnen",
  "Otherwise open it from Lumen\u2019s command bar or the champ select panel.": "Sonst \xFCber Lumens Befehlsleiste oder das Panel in der Champion-Auswahl \xF6ffnen.",
  "Team": "Team",
  "Lumen: game analysis": "Lumen: Spielanalyse",
  "The game analysis appears in normal champ select and when a game starts.": "Die Spielanalyse erscheint in normaler Champion-Auswahl und beim Spielstart.",
  "Iron": "Eisen",
  "Bronze": "Bronze",
  "Silver": "Silber",
  "Gold": "Gold",
  "Platinum": "Platin",
  "Emerald": "Smaragd",
  "Diamond": "Diamant",
  "Master": "Meister",
  "Grandmaster": "Gro\xDFmeister",
  "Challenger": "Herausforderer"
};
var WORDS_DE = { two: "zwei", three: "drei", four: "vier", five: "f\xFCnf" };
function setLang(l) {
  lang = /^de/i.test(String(l || "")) ? "de" : "en";
  document.documentElement.dataset.luLang = lang;
}
var getLang = () => lang;
function t(key, vars) {
  const s2 = lang === "de" && DE[key] || key;
  return vars ? s2.replace(/\{(\w+)\}/g, (m, k) => k in vars ? String(vars[k]) : m) : s2;
}
function word(en) {
  return lang === "de" ? WORDS_DE[en] || en : en;
}
async function detectLang(get2) {
  const r = await get2("/riotclient/region-locale", null);
  setLang(r && (r.locale || r.webLanguage) || document.documentElement.lang || navigator.language);
  return lang;
}

// src/data.js
var GD = "/lol-game-data/assets/v1";
var state = {
  ready: false,
  champions: [],
  // sorted by mastery, then name
  championById: /* @__PURE__ */ new Map(),
  skinById: /* @__PURE__ */ new Map(),
  wallet: { rp: null, orange: null, mythic: null },
  sales: [],
  // skin ids currently on weekly sale
  loadedAt: 0
};
var listeners = /* @__PURE__ */ new Set();
var onData = (fn) => (listeners.add(fn), () => listeners.delete(fn));
var emit = () => listeners.forEach((fn) => fn(state));
var data = state;
var RARITY = {
  kNoRarity: null,
  kRare: "Rare",
  kEpic: "Epic",
  kLegendary: "Legendary",
  kMythic: "Mythic",
  kUltimate: "Ultimate",
  kExalted: "Exalted",
  kTranscendent: "Transcendent"
};
function currencyLabel(c) {
  if (!c) return "";
  if (c === "RP") return "RP";
  if (/mythic|ME/i.test(c)) return "ME";
  if (/IP|BE|blue/i.test(c)) return "BE";
  return c;
}
function rpPrice(prices) {
  if (!Array.isArray(prices) || !prices.length) return null;
  const p = prices.find((x) => x.currency === "RP") || prices[0];
  if (!p || !(p.cost > 0)) return null;
  return { cost: p.cost, currency: currencyLabel(p.currency) };
}
async function loadStatic() {
  const [skins, champs, lines] = await Promise.all([
    get(`${GD}/skins.json`, {}),
    get(`${GD}/champion-summary.json`, []),
    get(`${GD}/skinlines.json`, [])
  ]);
  const lineName = new Map((lines || []).map((l) => [l.id, l.name]));
  return { skins: skins || {}, champs: champs || [], lineName };
}
async function loadAccount() {
  const [catalog, sales, offers, loot, mastery, rp, wallet] = await Promise.all([
    get("/lol-catalog/v1/items/CHAMPION_SKIN", null),
    get("/lol-store/v1/catalog/sales", []),
    get("/lol-yourshop/v1/offers", []),
    get("/lol-loot/v1/player-loot", []),
    get("/lol-champion-mastery/v1/local-player/champion-mastery", []),
    get("/lol-inventory/v1/wallet/RP", null),
    get("/lol-store/v1/wallet", null)
  ]);
  let ownedFallback = null;
  if (!Array.isArray(catalog)) {
    const inv = await get("/lol-inventory/v2/inventory/CHAMPION_SKIN", []);
    ownedFallback = new Set((inv || []).map((i) => i.itemId));
  }
  return { catalog: catalog || [], sales, offers, loot, mastery, rp, wallet, ownedFallback };
}
function firstNumber(obj) {
  if (typeof obj === "number") return obj;
  if (!obj || typeof obj !== "object") return null;
  for (const v of Object.values(obj)) if (typeof v === "number") return v;
  return null;
}
function build(stat, acc) {
  const catalogById = /* @__PURE__ */ new Map();
  for (const item of acc.catalog) {
    if (item && item.inventoryType === "CHAMPION_SKIN" && item.subInventoryType !== "RECOLOR") {
      catalogById.set(item.itemId, item);
    }
  }
  const saleById = /* @__PURE__ */ new Map();
  for (const s2 of Array.isArray(acc.sales) ? acc.sales : []) {
    if (!s2 || !s2.item || s2.item.inventoryType !== "CHAMPION_SKIN" || !s2.sale) continue;
    const p = rpPrice(s2.sale.prices);
    if (p) saleById.set(s2.item.itemId, { cost: p.cost, endDate: s2.sale.endDate || null });
  }
  const offerById = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(acc.offers) ? acc.offers : []) {
    if (!o || !o.revealed || o.owned || !o.skinId) continue;
    offerById.set(o.skinId, {
      cost: o.discountPrice,
      original: o.originalPrice,
      endDate: o.expirationDate || null
    });
  }
  const shardById = /* @__PURE__ */ new Map();
  const permanentById = /* @__PURE__ */ new Set();
  let orange = null;
  let mythic = null;
  for (const l of Array.isArray(acc.loot) ? acc.loot : []) {
    if (!l) continue;
    if (l.lootId === "CURRENCY_cosmetic") orange = l.count;
    else if (l.lootId === "CURRENCY_mythic") mythic = l.count;
    else if (l.type === "SKIN_RENTAL" && l.storeItemId) {
      shardById.set(l.storeItemId, { count: l.count || 1, essence: l.upgradeEssenceValue || null });
    } else if (l.type === "SKIN" && l.storeItemId) permanentById.add(l.storeItemId);
  }
  const masteryById = new Map(
    (Array.isArray(acc.mastery) ? acc.mastery : []).map((m) => [m.championId, m.championPoints || 0])
  );
  const champions = /* @__PURE__ */ new Map();
  for (const c of stat.champs) {
    if (!c || c.id <= 0) continue;
    champions.set(c.id, {
      id: c.id,
      name: c.name,
      alias: c.alias,
      icon: c.squarePortraitPath,
      mastery: masteryById.get(c.id) || 0,
      skins: []
    });
  }
  const skinById = /* @__PURE__ */ new Map();
  for (const raw of Object.values(stat.skins)) {
    if (!raw || raw.skinClassification !== "kChampion") continue;
    const championId = Math.floor(raw.id / 1e3);
    const champ4 = champions.get(championId);
    if (!champ4) continue;
    const item = catalogById.get(raw.id);
    const owned = raw.isBase ? true : acc.ownedFallback ? acc.ownedFallback.has(raw.id) : Boolean(item && item.owned);
    const lineId = raw.skinLines && raw.skinLines[0] ? raw.skinLines[0].id : null;
    const price = item ? rpPrice(item.prices) : null;
    const sale = saleById.get(raw.id) || null;
    const offer = offerById.get(raw.id) || null;
    const skin = {
      id: raw.id,
      championId,
      champion: champ4.name,
      name: raw.name,
      isBase: Boolean(raw.isBase),
      rarity: RARITY[raw.rarity] ? t(RARITY[raw.rarity]) : null,
      legacy: Boolean(raw.isLegacy),
      line: lineId ? stat.lineName.get(lineId) || null : null,
      description: raw.description || "",
      splash: raw.uncenteredSplashPath || raw.splashPath,
      splashCentered: raw.splashPath,
      tile: raw.tilePath,
      card: raw.loadScreenPath || raw.tilePath,
      video: raw.collectionSplashVideoPath || raw.splashVideoPath || null,
      chromas: Array.isArray(raw.chromas) ? raw.chromas.length : 0,
      owned,
      price,
      purchasable: Boolean(price) && !owned,
      sale: !owned && sale && price ? { ...sale, original: price.cost } : null,
      offer: !owned ? offer : null,
      shard: !owned ? shardById.get(raw.id) || null : null,
      permanentInLoot: !owned && permanentById.has(raw.id)
    };
    skin.bestCost = bestCost(skin);
    champ4.skins.push(skin);
    skinById.set(skin.id, skin);
  }
  const list = [...champions.values()].filter((c) => c.skins.some((s2) => s2.isBase));
  for (const c of list) {
    c.skins.sort((a, b) => a.id - b.id);
    const missing2 = c.skins.filter((s2) => !s2.owned && !s2.isBase);
    c.ownedCount = c.skins.filter((s2) => s2.owned && !s2.isBase).length;
    c.totalCount = c.skins.filter((s2) => !s2.isBase).length;
    c.completeCost = missing2.reduce((sum, s2) => sum + (s2.price && s2.price.currency === "RP" ? s2.price.cost : 0), 0);
  }
  list.sort((a, b) => b.mastery - a.mastery || a.name.localeCompare(b.name));
  state.champions = list;
  state.championById = new Map(list.map((c) => [c.id, c]));
  state.skinById = skinById;
  state.sales = [...saleById.keys()].filter((id) => skinById.has(id) && !skinById.get(id).owned);
  state.wallet = {
    rp: acc.wallet && typeof acc.wallet.rp === "number" ? acc.wallet.rp : firstNumber(acc.rp),
    orange,
    mythic
  };
  state.ready = true;
  state.loadedAt = Date.now();
}
function bestCost(skin) {
  const options = [];
  if (skin.price && skin.price.currency === "RP") options.push(skin.price.cost);
  if (skin.sale) options.push(skin.sale.cost);
  if (skin.offer && skin.offer.cost > 0) options.push(skin.offer.cost);
  return options.length ? Math.min(...options) : null;
}
var staticCache = null;
var loading = null;
function load() {
  if (loading) return loading;
  loading = (async () => {
    try {
      if (!staticCache) staticCache = await loadStatic();
      const acc = await loadAccount();
      build(staticCache, acc);
      emit();
    } catch (e) {
      warn("data load failed", e);
    } finally {
      loading = null;
    }
    return state;
  })();
  return loading;
}
var refreshTimer = 0;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(load, 1500);
}
function watch() {
  for (const uri of [
    "/lol-inventory/v1/wallet",
    "/lol-inventory/v2/inventory/CHAMPION_SKIN",
    "/lol-loot/v1/player-loot",
    "/lol-yourshop/v1/offers"
  ]) {
    observe(uri, scheduleRefresh);
  }
}
function skinsForChampion(championId) {
  const c = state.championById.get(championId);
  return c ? c.skins : [];
}

// src/dom.js
function h(tag, props, ...children) {
  const el2 = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === void 0 || v === null || v === false) continue;
      if (k === "class") el2.className = v;
      else if (k === "style" && typeof v === "object") Object.assign(el2.style, v);
      else if (k.startsWith("on") && typeof v === "function") el2.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === "html") el2.innerHTML = v;
      else if (v === true) el2.setAttribute(k, "");
      else el2.setAttribute(k, v);
    }
  }
  append(el2, children);
  return el2;
}
function append(el2, children) {
  for (const c of children) {
    if (c === null || c === void 0 || c === false) continue;
    if (Array.isArray(c)) append(el2, c);
    else el2.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}
function fill(el2, ...children) {
  el2.replaceChildren();
  append(el2, children);
  return el2;
}
function svg(markup) {
  const t2 = document.createElement("template");
  t2.innerHTML = markup.trim();
  return t2.content.firstChild;
}
var fmt = (n) => typeof n === "number" ? n.toLocaleString(getLang() === "de" ? "de-DE" : "en-US") : "";
function timeLeft(iso) {
  if (!iso) return "";
  const ms2 = new Date(iso).getTime() - Date.now();
  if (!(ms2 > 0)) return "";
  const hours = Math.floor(ms2 / 36e5);
  if (hours < 1) return t("ends within the hour");
  if (hours < 48) return t("{n} h left", { n: hours });
  return t("{n} days left", { n: Math.round(hours / 24) });
}
var LUMEN_SURFACES = "#lu-vault, #lu-tilt, .lu-settings";
function rescueClicks(target, onActivate) {
  const get2 = typeof target === "function" ? target : () => target;
  const inside = (e, el2) => {
    if (!el2.isConnected || !e.isTrusted) return false;
    const r = el2.getBoundingClientRect();
    if (!(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)) return false;
    const top = document.elementFromPoint(e.clientX, e.clientY);
    return !(top && top !== el2 && !el2.contains(top) && top.closest(LUMEN_SURFACES));
  };
  const swallow = (e) => {
    const el2 = get2();
    if (!el2) return false;
    if (e.target === el2 || el2.contains(e.target) || inside(e, el2)) {
      e.stopPropagation();
      return true;
    }
    return false;
  };
  const onClick = (e) => {
    if (swallow(e)) {
      e.preventDefault();
      onActivate(e);
    }
  };
  const types = ["pointerdown", "mousedown", "pointerup", "mouseup"];
  for (const type of types) window.addEventListener(type, swallow, true);
  window.addEventListener("click", onClick, true);
  return () => {
    for (const type of types) window.removeEventListener(type, swallow, true);
    window.removeEventListener("click", onClick, true);
  };
}

// src/icons.js
var wrap = (body2, size = 20) => `<svg class="lu-icon" width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body2}</svg>`;
var icons = {
  heart: wrap('<path d="M10 16.5 3.6 10.3a3.7 3.7 0 0 1 5.2-5.3L10 6.2l1.2-1.2a3.7 3.7 0 0 1 5.2 5.3Z"/>'),
  heartFill: wrap('<path fill="currentColor" d="M10 16.5 3.6 10.3a3.7 3.7 0 0 1 5.2-5.3L10 6.2l1.2-1.2a3.7 3.7 0 0 1 5.2 5.3Z"/>'),
  check: wrap('<path d="m4.5 10.5 3.5 3.5 7.5-8"/>'),
  close: wrap('<path d="m5 5 10 10M15 5 5 15"/>'),
  search: wrap('<circle cx="8.5" cy="8.5" r="5"/><path d="m12.5 12.5 4 4"/>'),
  gear: wrap('<circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2.2M10 15.3v2.2M2.5 10h2.2M15.3 10h2.2M4.7 4.7l1.6 1.6M13.7 13.7l1.6 1.6M4.7 15.3l1.6-1.6M13.7 6.3l1.6-1.6"/>'),
  shard: wrap('<path d="M10 2.5 15 8l-5 9.5L5 8Z"/><path d="M5 8h10"/>'),
  tag: wrap('<path d="M3 3h7l7 7-7 7-7-7Z"/><circle cx="7" cy="7" r="1.2"/>'),
  arrow: wrap('<path d="M4 10h12M11 5l5 5-5 5"/>'),
  chevron: wrap('<path d="m5 8 5 5 5-5"/>'),
  eye: wrap('<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Z"/><circle cx="10" cy="10" r="2.5"/>'),
  eyeOff: wrap('<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Z" opacity="0.45"/><path d="m3.5 3.5 13 13"/>'),
  play: wrap('<path d="M7 5v10l8-5Z"/>'),
  image: wrap('<path d="M3 4h14v12H3Z"/><path d="m3 13 4-4 4 4 2-2 4 4"/>'),
  // The Lumen mark: a lens flare inside the client's diamond.
  mark: `<svg class="lu-mark" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 1.5 20.5 11 11 20.5 1.5 11Z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M11 5.5 12.4 9.6 16.5 11 12.4 12.4 11 16.5 9.6 12.4 5.5 11 9.6 9.6Z" fill="currentColor"/></svg>`
};

// src/palette.js
var cache = /* @__PURE__ */ new Map();
var FALLBACK = { accent: "#c8aa6e", deep: "#1e2328", glow: "rgba(200,170,110,0.35)", rgb: [200, 170, 110] };
function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s2 = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h2;
  if (max === r) h2 = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h2 = (b - r) / d + 2;
  else h2 = (r - g) / d + 4;
  return [h2 * 60, s2, l];
}
function hsl(h2, s2, l) {
  return `hsl(${Math.round(h2)} ${Math.round(s2 * 100)}% ${Math.round(l * 100)}%)`;
}
function hslToRgb(h2, s2, l) {
  const k = (n) => (n + h2 / 30) % 12;
  const a = s2 * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
async function paletteFor(src) {
  if (!src) return FALLBACK;
  if (cache.has(src)) return cache.get(src);
  const job = (async () => {
    try {
      const img = await loadImage(src);
      const W = 48, H = 27;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, W, H);
      const px = ctx.getImageData(0, 0, W, H).data;
      const buckets = new Array(24).fill(0).map(() => ({ w: 0, h: 0, s: 0, l: 0 }));
      for (let i = 0; i < px.length; i += 4) {
        const [h3, s3, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
        if (l < 0.12 || l > 0.92 || s3 < 0.18) continue;
        const w = s3 * s3 * (1 - Math.abs(l - 0.5) * 1.4);
        const b = buckets[Math.floor(h3 / 15) % 24];
        b.w += w;
        b.h += h3 * w;
        b.s += s3 * w;
        b.l += l * w;
      }
      const best = buckets.reduce((a, b) => b.w > a.w ? b : a);
      if (best.w < 0.5) return FALLBACK;
      const h2 = best.h / best.w;
      const s2 = Math.min(0.85, Math.max(0.45, best.s / best.w));
      const accent = hsl(h2, s2, 0.68);
      const deep = hsl(h2, Math.min(0.6, s2), 0.1);
      const glow = `hsl(${Math.round(h2)} ${Math.round(s2 * 100)}% 60% / 0.35)`;
      return { accent, deep, glow, rgb: hslToRgb(h2, s2, 0.68) };
    } catch {
      return FALLBACK;
    }
  })();
  cache.set(src, job);
  return job;
}

// src/store.js
var KEY_WISH = "lumen.wishlist";
var KEY_SETTINGS = "lumen.settings";
var KEY_SEEN_SALES = "lumen.seenSales";
var backend = {
  get(key, fallback) {
    try {
      if (window.DataStore) {
        const v = window.DataStore.get(key);
        return v === void 0 || v === null ? fallback : v;
      }
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      if (window.DataStore) window.DataStore.set(key, value);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
};
var DEFAULT_SETTINGS = {
  stage: true,
  // reactive champ select
  motion: true,
  // slow drift + parallax on the stage
  video: true,
  // animated splash where the client has one
  launcher: true,
  // small Lumen button in the client corner
  saleAlerts: true,
  // toast when a wishlist skin is discounted
  euroPer1000Rp: 0,
  // 0 = hide euro estimate; user sets their own rate
  filmAuto: false,
  // open Film Room by itself after a game
  tiltGuard: false,
  // opt-in
  tiltLosses: 2,
  tiltMinutes: 5,
  csCards: true,
  // Matchup Memory and Smart Pick in champ select
  playerAnalysis: true,
  // game analysis: all players at game start, visible teammates in normal champ select
  playerAnalysisAuto: true,
  // open the game analysis by itself when a game starts
  historyWindow: 50
};
var loadKey = (key, fallback) => backend.get(key, fallback);
var saveKey = (key, value) => backend.set(key, value);
var listeners2 = /* @__PURE__ */ new Set();
var wishlist = new Set(backend.get(KEY_WISH, []));
var settings = { ...DEFAULT_SETTINGS, ...backend.get(KEY_SETTINGS, {}) };
function emit2() {
  for (const fn of listeners2) fn();
}
function subscribe(fn) {
  listeners2.add(fn);
  return () => listeners2.delete(fn);
}
var isWished = (id) => wishlist.has(id);
var wishIds = () => [...wishlist];
function toggleWish(id) {
  if (wishlist.has(id)) wishlist.delete(id);
  else wishlist.add(id);
  backend.set(KEY_WISH, [...wishlist]);
  emit2();
  return wishlist.has(id);
}
var getSettings = () => settings;
function setSetting(key, value) {
  settings = { ...settings, [key]: value };
  backend.set(KEY_SETTINGS, settings);
  emit2();
}
function unseenSaleKeys(keys) {
  const seen = new Set(backend.get(KEY_SEEN_SALES, []));
  return keys.filter((k) => !seen.has(k));
}
function markSalesSeen(keys) {
  const seen = backend.get(KEY_SEEN_SALES, []);
  const merged = [.../* @__PURE__ */ new Set([...seen, ...keys])].slice(-300);
  backend.set(KEY_SEEN_SALES, merged);
}

// src/csroot.js
var ROOT_SELECTORS = [".champion-select", "#champion-select", ".champ-select-root"];
var KEY_POS = "lumen.csPos.v2";
var KEY_FOLD = "lumen.csFolded";
function findRoot() {
  for (const s2 of ROOT_SELECTORS) {
    const el2 = document.querySelector(s2);
    if (el2) return el2;
  }
  return null;
}
function applyPosition(col, root) {
  const pos = loadKey(KEY_POS, null);
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) {
    col.style.left = col.style.top = "";
    col.classList.remove("is-placed");
    return;
  }
  const r = root.getBoundingClientRect();
  const w = col.offsetWidth || 272;
  const left2 = Math.max(0, Math.min(r.width - w, pos.x * r.width));
  const top = Math.max(0, Math.min(r.height - 40, pos.y * r.height));
  col.style.left = `${Math.round(left2)}px`;
  col.style.top = `${Math.round(top)}px`;
  col.classList.add("is-placed");
}
function setFolded(col, folded) {
  col.classList.toggle("is-folded", folded);
  const btn = col.querySelector(".lu-cs-fold");
  if (btn) {
    btn.setAttribute("aria-expanded", folded ? "false" : "true");
    btn.title = folded ? t("Show Lumen") : t("Hide Lumen");
  }
}
function makeBar(col, root) {
  const fold = h("button", { class: "lu-cs-fold", type: "button", "aria-label": t("Show or hide Lumen cards") }, svg(icons.chevron));
  const bar = h("div", { class: "lu-cs-bar", title: t("Drag to move. Double-click to reset.") }, svg(icons.mark), h("span", null, "Lumen"), h("i", { class: "lu-cs-grip", "aria-hidden": "true" }), fold);
  fold.addEventListener("click", (e) => {
    e.stopPropagation();
    const folded = !col.classList.contains("is-folded");
    setFolded(col, folded);
    saveKey(KEY_FOLD, folded);
  });
  let drag = null;
  bar.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".lu-cs-fold, .lu-cs-team")) return;
    const r = root.getBoundingClientRect();
    const c = col.getBoundingClientRect();
    drag = { dx: e.clientX - c.left, dy: e.clientY - c.top, r, w: c.width, x0: e.clientX, y0: e.clientY, moved: false };
    bar.setPointerCapture(e.pointerId);
    col.classList.add("is-dragging");
    e.preventDefault();
  });
  bar.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 4) return;
    drag.moved = true;
    const left2 = Math.max(0, Math.min(drag.r.width - drag.w, e.clientX - drag.r.left - drag.dx));
    const top = Math.max(0, Math.min(drag.r.height - 40, e.clientY - drag.r.top - drag.dy));
    col.style.left = `${Math.round(left2)}px`;
    col.style.top = `${Math.round(top)}px`;
    col.classList.add("is-placed");
  });
  const end = () => {
    if (!drag) return;
    const { r, moved } = drag;
    drag = null;
    col.classList.remove("is-dragging");
    if (!moved) return;
    saveKey(KEY_POS, { x: parseFloat(col.style.left) / r.width, y: parseFloat(col.style.top) / r.height });
  };
  bar.addEventListener("pointerup", end);
  bar.addEventListener("pointercancel", end);
  bar.addEventListener("dblclick", (e) => {
    if (e.target.closest(".lu-cs-fold, .lu-cs-team")) return;
    saveKey(KEY_POS, null);
    applyPosition(col, root);
  });
  return bar;
}
function csColumn(root = findRoot()) {
  if (!root) return null;
  let col = root.querySelector(":scope > .lu-cs-col");
  if (!col) {
    col = h("div", { class: "lu-cs-col" });
    const cards = h("div", { class: "lu-cs-cards" });
    col.append(makeBar(col, root), cards);
    const sync = () => col.classList.toggle("is-empty", cards.childElementCount === 0);
    new MutationObserver(sync).observe(cards, { childList: true });
    sync();
    root.append(col);
    setFolded(col, Boolean(loadKey(KEY_FOLD, false)));
    applyPosition(col, root);
  }
  return col.querySelector(".lu-cs-cards");
}
function removeColumn() {
  document.querySelectorAll(".lu-cs-col").forEach((el2) => el2.remove());
}

// src/stage.js
var NAME_SELECTORS = [".skin-name-text", ".skins-pane__skin-title"];
var openVault = () => {
};
var setVaultOpener = (fn) => openVault = fn;
var st = {
  inSession: false,
  championId: 0,
  sessionSkinId: 0,
  carouselName: "",
  skinId: 0,
  root: null,
  el: null,
  layers: [],
  front: 0,
  card: null,
  shownSrc: "",
  domObserver: null,
  raf: 0
};
function currentSkin() {
  const skins = skinsForChampion(st.championId);
  if (!skins.length) return null;
  const selected = skins.find((s2) => s2.id === st.sessionSkinId);
  if (st.carouselName) {
    const n = st.carouselName.trim().toLowerCase();
    const byName = skins.find((s2) => s2.name.toLowerCase() === n);
    if (byName && !byName.owned && !byName.isBase) return byName;
  }
  return selected || skins.find((s2) => s2.isBase) || skins[0];
}
function mount() {
  const root = findRoot();
  if (!root) return false;
  if (st.el && st.root === root && root.contains(st.el) && root.contains(st.card)) return true;
  unmount();
  st.root = root;
  if (getComputedStyle(root).position === "static") root.style.position = "relative";
  root.style.isolation = "isolate";
  st.layers = [0, 1].map(() => h("div", { class: "lu-stage-layer" }));
  st.card = h("aside", { class: "lu-card lu-skincard", "aria-live": "polite" });
  st.el = h(
    "div",
    { id: "lu-stage", class: getSettings().motion ? "lu-motion" : "" },
    h("div", { class: "lu-stage-drift" }, st.layers),
    h("div", { class: "lu-stage-wash" }),
    h("div", { class: "lu-stage-vignette" })
  );
  root.prepend(st.el);
  csColumn(root).prepend(st.card);
  document.documentElement.classList.add("lumen-stage-on");
  root.addEventListener("mousemove", onParallax, { passive: true });
  st.shownSrc = "";
  return true;
}
function unmount() {
  if (st.root) st.root.removeEventListener("mousemove", onParallax);
  if (st.el) st.el.remove();
  if (st.card) st.card.remove();
  st.el = null;
  st.card = null;
  st.root = null;
  st.layers = [];
  st.shownSrc = "";
  document.documentElement.classList.remove("lumen-stage-on");
}
function onParallax(e) {
  if (!st.el || !getSettings().motion) return;
  const r = st.root.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  cancelAnimationFrame(st.raf);
  st.raf = requestAnimationFrame(() => {
    st.el.style.setProperty("--lu-px", (x * -14).toFixed(1) + "px");
    st.el.style.setProperty("--lu-py", (y * -9).toFixed(1) + "px");
  });
}
function showArt(skin) {
  const settings2 = getSettings();
  const useVideo = settings2.video && skin.video;
  const src = useVideo ? skin.video : skin.splash;
  if (!src || src === st.shownSrc) return;
  st.shownSrc = src;
  const next = st.layers[1 - st.front];
  const prev = st.layers[st.front];
  next.replaceChildren();
  const media = useVideo ? h("video", { src, muted: true, loop: true, autoplay: true, playsinline: true, preload: "auto" }) : h("img", { src, alt: "", decoding: "async" });
  if (useVideo) media.muted = true;
  const reveal = () => {
    if (st.shownSrc !== src) return;
    next.classList.add("is-front");
    prev.classList.remove("is-front");
    st.front = 1 - st.front;
  };
  if (useVideo) {
    media.addEventListener("loadeddata", reveal, { once: true });
    media.addEventListener("error", () => {
      next.replaceChildren(h("img", { src: skin.splash, alt: "", onload: reveal }));
    }, { once: true });
  } else media.addEventListener("load", reveal, { once: true });
  next.append(media);
}
async function tint(skin) {
  const pal = await paletteFor(skin.tile || skin.splash);
  if (!st.el || st.skinId !== skin.id) return;
  for (const el2 of [st.el, st.card, document.querySelector(".lu-cs-col")]) {
    if (!el2) continue;
    el2.style.setProperty("--lu-accent", pal.accent);
    el2.style.setProperty("--lu-deep", pal.deep);
    el2.style.setProperty("--lu-glow", pal.glow);
  }
}
function priceLine(skin) {
  if (skin.isBase) return h("span", { class: "lu-state is-owned" }, svg(icons.check), t("Default"));
  if (skin.owned) return h("span", { class: "lu-state is-owned" }, svg(icons.check), t("Owned"));
  const parts = [];
  if (skin.offer) {
    parts.push(h("span", { class: "lu-state is-deal" }, svg(icons.tag), t("{cost} RP in Your Shop", { cost: fmt(skin.offer.cost) })));
  } else if (skin.sale) {
    parts.push(
      h("span", { class: "lu-state is-deal" }, svg(icons.tag), `${fmt(skin.sale.cost)} RP`),
      h("s", { class: "lu-was" }, fmt(skin.sale.original))
    );
  } else if (skin.price) {
    parts.push(h("span", { class: "lu-state" }, `${fmt(skin.price.cost)} ${skin.price.currency}`));
  } else {
    parts.push(h("span", { class: "lu-state is-muted" }, skin.legacy ? t("Legacy, not in store") : t("Not in store")));
  }
  if (skin.shard) parts.push(h("span", { class: "lu-state is-shard" }, svg(icons.shard), t("Shard in loot")));
  return parts;
}
function renderCard(skin) {
  if (!st.card) return;
  const quiet = skin.owned || skin.isBase;
  st.card.classList.toggle("is-quiet", quiet);
  const wished = isWished(skin.id);
  const deadline = skin.offer ? timeLeft(skin.offer.endDate) : skin.sale ? timeLeft(skin.sale.endDate) : "";
  fill(
    st.card,
    h(
      "div",
      { class: "lu-skin-text" },
      h("div", { class: "lu-card-name", title: [skin.name, skin.line, skin.rarity].filter(Boolean).join(" \xB7 ") }, skin.isBase ? skin.champion : skin.name),
      h("div", { class: "lu-card-price" }, priceLine(skin), deadline ? h("span", { class: "lu-state is-muted" }, deadline) : null)
    ),
    h(
      "div",
      { class: "lu-card-actions" },
      quiet ? null : h(
        "button",
        {
          class: "lu-iconbtn" + (wished ? " is-on" : ""),
          "aria-pressed": wished ? "true" : "false",
          "aria-label": wished ? t("Remove from wishlist") : t("Add to wishlist"),
          title: wished ? t("Remove from wishlist") : t("Add to wishlist"),
          onclick: () => toggleWish(skin.id)
        },
        svg(wished ? icons.heartFill : icons.heart)
      ),
      h(
        "button",
        { class: "lu-iconbtn lu-vault-btn", "aria-label": t("Open in the Lumen Vault"), title: t("Open this champion in the Lumen Vault"), onclick: () => openVault({ championId: skin.championId, skinId: skin.id }) },
        svg(icons.mark)
      )
    )
  );
}
function render() {
  const settings2 = getSettings();
  if (!st.inSession || !settings2.stage || !st.championId) return unmount();
  if (!data.ready) return;
  if (!mount()) return;
  st.el.classList.toggle("lu-motion", settings2.motion);
  const skin = currentSkin();
  if (!skin) return;
  const changed = skin.id !== st.skinId;
  st.skinId = skin.id;
  showArt(skin);
  renderCard(skin);
  if (changed) tint(skin);
}
function readCarouselName() {
  for (const s2 of NAME_SELECTORS) {
    const el2 = document.querySelector(s2);
    if (el2 && el2.textContent.trim()) return el2.textContent.trim();
  }
  const root = st.root || findRoot();
  if (!root || !st.championId) return "";
  const names = new Map(skinsForChampion(st.championId).filter((k) => !k.isBase).map((k) => [k.name.toLowerCase(), k.name]));
  if (!names.size) return "";
  return findText(root, names) || "";
}
function findText(node, names, depth = 0) {
  if (depth > 40) return null;
  for (let c = node.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 3) {
      const t2 = c.nodeValue.trim().toLowerCase();
      if (t2 && names.has(t2)) {
        const el2 = c.parentElement || (node.host ? node.host : null);
        if (el2 && !el2.closest?.(".lu-cs-col, #lu-stage") && el2.getClientRects().length) return names.get(t2);
      }
    } else if (c.nodeType === 1) {
      if (c.id === "lu-stage" || c.classList.contains("lu-cs-col")) continue;
      if (c.shadowRoot) {
        const hit2 = findText(c.shadowRoot, names, depth + 1);
        if (hit2) return hit2;
      }
      const hit = findText(c, names, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
}
function watchDom() {
  if (st.domObserver) return;
  let queued2 = false;
  st.domObserver = new MutationObserver(() => {
    if (queued2) return;
    queued2 = true;
    requestAnimationFrame(() => {
      queued2 = false;
      const name2 = readCarouselName();
      const rootGone = st.el && !document.contains(st.el);
      if (name2 !== st.carouselName || rootGone || !st.el && findRoot()) {
        st.carouselName = name2;
        render();
      }
    });
  });
  st.domObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
}
function stopDom() {
  if (st.domObserver) st.domObserver.disconnect();
  st.domObserver = null;
}
function onSession(session, event) {
  if (!session || event && event.eventType === "Delete") {
    st.inSession = false;
    st.championId = 0;
    st.carouselName = "";
    st.skinId = 0;
    stopDom();
    unmount();
    return;
  }
  const me2 = (session.myTeam || []).find((p) => p.cellId === session.localPlayerCellId);
  if (!me2) return;
  if (!st.inSession && !data.ready) load();
  st.inSession = true;
  const champ4 = me2.championId || me2.championPickIntent || 0;
  if (champ4 !== st.championId) st.carouselName = "";
  st.championId = champ4;
  st.sessionSkinId = me2.selectedSkinId || 0;
  watchDom();
  render();
}
function initStage() {
  observe("/lol-champ-select/v1/session", onSession);
  get("/lol-champ-select/v1/session", null).then((s2) => s2 && onSession(s2));
  onData(render);
  subscribe(render);
}

// src/modeselect.js
var KEY = "lumen.modeSelect.v1";
var SCREEN = ".parties-game-select-screen";
var ms = {
  hidden: normalize(loadKey(KEY, null)),
  editing: false,
  queues: /* @__PURE__ */ new Map(),
  // lowercased description -> queue id
  queuesLoaded: false,
  queued: false,
  listeners: /* @__PURE__ */ new Set()
};
function normalize(v) {
  const o = v && typeof v === "object" ? v : {};
  return { navs: arr(o.navs), modes: arr(o.modes), queues: arr(o.queues) };
}
function arr(a) {
  return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
}
var hiddenCount = () => ms.hidden.navs.length + ms.hidden.modes.length + ms.hidden.queues.length;
function resetModeSelect() {
  ms.hidden = normalize(null);
  saveKey(KEY, ms.hidden);
  apply();
  ms.listeners.forEach((fn) => fn());
}
function queueName(div) {
  const n = div.querySelector(".queue-id");
  return (n ? n.textContent : div.textContent).trim();
}
function keyOf(kind, el2) {
  if (kind === "navs") return el2.getAttribute("data-category") || "";
  if (kind === "modes") return el2.getAttribute("data-game-mode") || "";
  const name2 = queueName(el2);
  const id = ms.queues.get(name2.toLowerCase());
  return id ? `q${id}` : `name:${name2.toLowerCase()}`;
}
function items(screen) {
  return [
    ...[...screen.querySelectorAll(".parties-game-navs-item[data-category]")].map((el2) => ["navs", el2]),
    ...[...screen.querySelectorAll(".game-type-card[data-game-mode]")].map((el2) => ["modes", el2]),
    ...[...screen.querySelectorAll(".parties-game-type-card-category-div")].map((el2) => ["queues", el2])
  ];
}
async function loadQueues() {
  if (ms.queuesLoaded) return;
  ms.queuesLoaded = true;
  const list = await get("/lol-game-queues/v1/queues", []);
  for (const q of Array.isArray(list) ? list : []) {
    if (q && q.description) ms.queues.set(String(q.description).trim().toLowerCase(), q.id);
    if (q && q.shortName) ms.queues.set(String(q.shortName).trim().toLowerCase(), q.id);
  }
  schedule();
}
function isHidden(kind, key) {
  return ms.hidden[kind].includes(key);
}
function toggle(kind, key) {
  const list = ms.hidden[kind];
  const i = list.indexOf(key);
  if (i >= 0) list.splice(i, 1);
  else list.push(key);
  saveKey(KEY, ms.hidden);
  apply();
  ms.listeners.forEach((fn) => fn());
}
function chipFor(kind, el2, key) {
  let chip = el2.querySelector(":scope > .lu-ms-chip");
  if (!chip) {
    chip = h("span", { class: "lu-ms-chip", role: "button", tabindex: "0" });
    el2.append(chip);
  }
  const off = isHidden(kind, key);
  chip.dataset.kind = kind;
  chip.dataset.key = key;
  chip.classList.toggle("is-off", off);
  chip.title = off ? t("Show again") : t("Hide");
  chip.setAttribute("aria-label", chip.title);
  if (chip.dataset.state !== String(off)) {
    chip.dataset.state = String(off);
    chip.innerHTML = off ? icons.eyeOff : icons.eye;
  }
  return chip;
}
function apply() {
  const screen = document.querySelector(SCREEN);
  if (!screen) return;
  screen.classList.toggle("lu-ms-editing", ms.editing);
  for (const [kind, el2] of items(screen)) {
    const key = keyOf(kind, el2);
    if (!key) continue;
    const selected = el2.classList.contains("selected") || el2.getAttribute("active") === "true";
    el2.classList.toggle("lu-ms-hidden", isHidden(kind, key) && !selected && !ms.editing);
    el2.classList.toggle("lu-ms-off", isHidden(kind, key) && ms.editing);
    if (ms.editing) chipFor(kind, el2, key);
    else {
      const chip = el2.querySelector(":scope > .lu-ms-chip");
      if (chip) chip.remove();
    }
  }
  const row = screen.querySelector(".parties-game-type-select-wrapper");
  if (row) row.classList.toggle("lu-ms-packed", !ms.editing && Boolean(row.querySelector(":scope > .game-type-card.lu-ms-hidden")));
  placeButton(screen);
}
function placeButton(screen) {
  const navs = screen.querySelector(".parties-game-navs");
  if (!navs) return;
  let btn = navs.querySelector(":scope > .lu-ms-edit");
  if (!btn) {
    btn = h("span", { class: "lu-ms-edit", role: "button", tabindex: "0" });
    navs.append(btn);
  }
  const label = ms.editing ? t("Done") : t("Customize");
  if (btn.dataset.label !== label) {
    btn.dataset.label = label;
    btn.replaceChildren();
    btn.append(svg(icons.mark), h("span", null, label));
    if (!ms.editing && hiddenCount()) btn.append(h("small", null, String(hiddenCount())));
  }
  btn.classList.toggle("is-on", ms.editing);
  btn.title = ms.editing ? t("Finish customizing the mode selector") : t("Hide modes and queues you never play");
}
function schedule() {
  if (ms.queued) return;
  ms.queued = true;
  requestAnimationFrame(() => {
    ms.queued = false;
    apply();
  });
}
function onPointer(e) {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;
  const chip = target.closest(".lu-ms-chip");
  const btn = !chip && target.closest(".lu-ms-edit");
  if (!chip && !btn) return;
  if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
  e.stopPropagation();
  e.preventDefault();
  if (e.type !== "click" && e.type !== "keydown") return;
  if (chip) toggle(chip.dataset.kind, chip.dataset.key);
  else {
    ms.editing = !ms.editing;
    apply();
  }
}
function initModeSelect() {
  for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "keydown"]) {
    window.addEventListener(type, onPointer, true);
  }
  let seen = false;
  const check = () => {
    const screen = document.querySelector(SCREEN);
    if (screen && !seen) loadQueues();
    if (!screen && ms.editing) ms.editing = false;
    seen = Boolean(screen);
    if (screen) schedule();
  };
  new MutationObserver(check).observe(document.body, { childList: true, subtree: true });
  check();
}
var _modeSelect = ms;

// src/insights/rift.js
var RIFT_MAX_X = 14870;
var RIFT_MAX_Y = 14980;
function zoneOf(x, y) {
  const u = x / RIFT_MAX_X;
  const w = y / RIFT_MAX_Y;
  if (u < 0.24 && w < 0.24) return { area: "base", side: null, half: 100 };
  if (u > 0.76 && w > 0.76) return { area: "base", side: null, half: 200 };
  if (u < 0.14 && w > 0.26 || w > 0.86 && u < 0.74) return { area: "top", side: null, half: null };
  if (w < 0.14 && u > 0.26 || u > 0.86 && w < 0.74) return { area: "bot", side: null, half: null };
  if (Math.abs(u - w) < 0.075) return { area: "mid", side: null, half: null };
  if (Math.abs(u + w - 1) < 0.075) return { area: "river", side: u < w ? "top" : "bot", half: null };
  return { area: "jungle", side: w > u ? "top" : "bot", half: u + w < 1 ? 100 : 200 };
}
function toMap(x, y) {
  return { u: 0.0901 + 5564e-8 * x, v: 0.9137 - 5571e-8 * y };
}
var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function zoneIn(zone, mySide) {
  switch (zone.area) {
    case "base":
      return t(zone.half === mySide ? "in your base" : "in the enemy base");
    case "river":
      return t(zone.side === "top" ? "in the top-side river" : "in the bot-side river");
    case "jungle":
      return t(zone.half === mySide ? "in your jungle" : "in the enemy jungle");
    default:
      return t(`in ${zone.area} lane`);
  }
}
function zoneLabel(zone, mySide) {
  switch (zone.area) {
    case "base":
      return zone.half === mySide ? "your base" : "the enemy base";
    case "river":
      return `the ${zone.side}-side river`;
    case "jungle":
      return zone.half === mySide ? "your jungle" : "the enemy jungle";
    default:
      return `${zone.area} lane`;
  }
}

// src/insights/record.js
var RIFT_QUEUES = /* @__PURE__ */ new Set([400, 420, 430, 440, 480, 490]);
var isRiftQueue = (q) => RIFT_QUEUES.has(q);
function findMe(game, puuid) {
  const ids = game && game.participantIdentities;
  if (!Array.isArray(ids)) return null;
  const hit = ids.find((p) => p.player && p.player.puuid === puuid);
  return hit ? hit.participantId : null;
}
function frameFor(frames, pid, i) {
  const f = frames[i];
  return f && f.participantFrames ? f.participantFrames[String(pid)] : null;
}
function deriveRole(frames, pid) {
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
var patchOf = (v) => typeof v === "string" ? v.split(".").slice(0, 2).join(".") : "";
function buildRecord(game, timeline, myId) {
  if (!game || !myId || !timeline || !Array.isArray(timeline.frames) || timeline.frames.length < 2) return null;
  const parts = game.participants || [];
  const me2 = parts.find((p) => p.participantId === myId);
  if (!me2) return null;
  const frames = timeline.frames;
  const side = me2.teamId;
  const s2 = me2.stats || {};
  const roles = new Map(parts.map((p) => [p.participantId, deriveRole(frames, p.participantId)]));
  const role = roles.get(myId) || null;
  const rivals = role ? parts.filter((p) => p.teamId !== side && roles.get(p.participantId) === role) : [];
  const opp = rivals.length === 1 ? rivals[0] : null;
  const min = frames.map((_, i) => {
    const pf = frameFor(frames, myId, i) || {};
    const pos = pf.position || { x: 0, y: 0 };
    return { x: pos.x, y: pos.y, g: pf.totalGold || 0, cs: (pf.minionsKilled || 0) + (pf.jungleMinionsKilled || 0), lv: pf.level || 1 };
  });
  const oppMin = opp ? frames.map((_, i) => {
    const pf = frameFor(frames, opp.participantId, i) || {};
    return { g: pf.totalGold || 0, cs: (pf.minionsKilled || 0) + (pf.jungleMinionsKilled || 0), lv: pf.level || 1 };
  }) : null;
  const allyIds = parts.filter((p) => p.teamId === side && p.participantId !== myId).map((p) => p.participantId);
  const champOf = new Map(parts.map((p) => [p.participantId, p.championId]));
  const deaths = [];
  const kills = [];
  for (const f of frames) {
    for (const e of f.events || []) {
      if (e.type !== "CHAMPION_KILL" || !e.position) continue;
      const tsec = Math.round((e.timestamp || 0) / 1e3);
      if (e.victimId === myId) {
        const near = Math.min(frames.length - 1, Math.round(tsec / 60));
        const allyNear = allyIds.some((id) => {
          const pf = frameFor(frames, id, near);
          return pf && pf.position && dist(pf.position, e.position) < 2e3;
        });
        const assisting = (e.assistingParticipantIds || []).filter((id) => {
          const p = parts.find((q) => q.participantId === id);
          return p && p.teamId !== side;
        });
        const snap = parts.filter((p) => p.participantId !== myId).map((p) => {
          const pf = frameFor(frames, p.participantId, near);
          return pf && pf.position ? { champ: p.championId, ally: p.teamId === side, x: pf.position.x, y: pf.position.y } : null;
        }).filter(Boolean);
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
    win: Boolean(s2.win),
    side,
    champ: me2.championId,
    role,
    kda: [s2.kills || 0, s2.deaths || 0, s2.assists || 0],
    runes: {
      primary: s2.perkPrimaryStyle || 0,
      sub: s2.perkSubStyle || 0,
      perks: [s2.perk0, s2.perk1, s2.perk2, s2.perk3, s2.perk4, s2.perk5].map((v) => v || 0),
      shards: [s2.statPerk0, s2.statPerk1, s2.statPerk2].map((v) => v || 0)
    },
    items: [s2.item0, s2.item1, s2.item2, s2.item3, s2.item4, s2.item5, s2.item6].map((v) => v || 0),
    opp: opp ? { champ: opp.championId } : null,
    min,
    oppMin,
    deaths,
    kills,
    allies: allyIds.map((id) => champOf.get(id)),
    enemies: parts.filter((p) => p.teamId !== side).map((p) => p.championId)
  };
}

// src/insights/history.js
var KEY2 = "lumen.history.v1";
var NO_SYNC = /* @__PURE__ */ new Set(["ChampSelect", "GameStart", "InProgress", "Reconnect"]);
var PAGE = 20;
var pace = () => typeof window !== "undefined" && typeof window.__LUMEN_PACE === "number" ? window.__LUMEN_PACE : 300;
var history = {
  records: dedupe(loadKey(KEY2, []) || []),
  syncing: false,
  progress: { done: 0, total: 0 },
  lastError: null
};
var listeners3 = /* @__PURE__ */ new Set();
var onHistory = (fn) => (listeners3.add(fn), () => listeners3.delete(fn));
var emit3 = () => listeners3.forEach((fn) => {
  try {
    fn(history);
  } catch (e) {
    warn("history listener", e);
  }
});
var sleep = (ms2) => new Promise((r) => setTimeout(r, ms2));
var missing = /* @__PURE__ */ new Set();
var phase = "None";
var running = null;
var recordById = (id) => history.records.find((r) => r.id === id) || null;
function clearHistory() {
  history.records = [];
  saveKey(KEY2, []);
  emit3();
}
function dedupe(list) {
  const seen = /* @__PURE__ */ new Set();
  return list.filter((r) => r && !seen.has(r.id) && seen.add(r.id));
}
function persist() {
  const n = getSettings().historyWindow || 50;
  history.records = dedupe(history.records);
  history.records.sort((a, b) => b.at - a.at);
  history.records = history.records.slice(0, n);
  saveKey(KEY2, history.records);
}
async function listRiftGames(want) {
  const out = /* @__PURE__ */ new Map();
  for (let beg = 0; beg < want * 3 && out.size < want; beg += PAGE) {
    const page = await get(`/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=${beg}&endIndex=${beg + PAGE - 1}`, null);
    const games = page && page.games && Array.isArray(page.games.games) ? page.games.games : [];
    if (!games.length) break;
    let fresh = 0;
    for (const g of games) {
      if (out.has(g.gameId)) continue;
      fresh++;
      if (g.mapId === 11 && isRiftQueue(g.queueId)) out.set(g.gameId, g);
    }
    if (!fresh || games.length < PAGE) break;
  }
  return [...out.values()].slice(0, want);
}
function syncHistory({ reason = "manual" } = {}) {
  if (running) return running;
  if (NO_SYNC.has(phase)) return Promise.resolve(history);
  running = (async () => {
    history.syncing = true;
    history.lastError = null;
    emit3();
    try {
      const summoner = await get("/lol-summoner/v1/current-summoner", null);
      const puuid = summoner && summoner.puuid;
      if (!puuid) throw new Error("no summoner");
      const want = getSettings().historyWindow || 50;
      const listed = await listRiftGames(want);
      const known = new Set(history.records.map((r) => r.id));
      const todo = listed.filter((g) => !known.has(g.gameId) && !missing.has(g.gameId));
      history.progress = { done: 0, total: todo.length };
      emit3();
      for (const g of todo) {
        if (NO_SYNC.has(phase)) break;
        const game = await get(`/lol-match-history/v1/games/${g.gameId}`, null);
        await sleep(pace() / 2);
        const timeline = game ? await get(`/lol-match-history/v1/game-timelines/${g.gameId}`, null) : null;
        const rec = buildRecord(game, timeline, findMe(game, puuid));
        if (rec && !history.records.some((r) => r.id === rec.id)) history.records.push(rec);
        else missing.add(g.gameId);
        history.progress.done++;
        if (history.progress.done % 5 === 0) persist();
        emit3();
        await sleep(pace());
      }
      persist();
      log(`history: ${history.records.length} games (${reason})`);
    } catch (e) {
      history.lastError = String(e && e.message ? e.message : e);
      warn("history sync failed", e);
    } finally {
      history.syncing = false;
      running = null;
      emit3();
    }
    return history;
  })();
  return running;
}
var facts = /* @__PURE__ */ new Map();
async function champFacts(ids) {
  const need = [...new Set(ids)].filter((id) => id > 0 && !facts.has(id));
  await Promise.all(
    need.map(async (id) => {
      const c = await get(`/lol-game-data/assets/v1/champions/${id}.json`, null);
      if (c && c.tacticalInfo) facts.set(id, { damage: c.tacticalInfo.damageType, durability: c.playstyleInfo && c.playstyleInfo.durability || 1 });
    })
  );
  return facts;
}
function initHistory() {
  get("/lol-gameflow/v1/gameflow-phase", "None").then((p) => phase = p || "None");
  observe("/lol-gameflow/v1/gameflow-phase", (p) => {
    const before = phase;
    phase = p || "None";
    if (before !== phase && (phase === "EndOfGame" || phase === "Lobby" || phase === "None")) setTimeout(() => syncHistory({ reason: phase }), 4e3);
    emit3();
  });
  setTimeout(() => syncHistory({ reason: "start" }), 6e3);
}

// src/insights/analysis.js
var MIN_DEATHS = 15;
var MIN_MATCHUP = 3;
var MIN_STREAK = 10;
var MIN_POOL = 3;
var SESSION_GAP_MS = 45 * 6e4;
function phaseOf(t2) {
  if (t2 < 840) return "laning";
  if (t2 <= 1500) return "mid";
  return "late";
}
function shareWord(s2) {
  if (s2 >= 0.6) return t("Most");
  if (s2 >= 0.45) return t("Almost half");
  if (s2 >= 0.38) return t("Two in five");
  if (s2 >= 0.3) return t("About a third");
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
  const m = times.map((t2) => t2 / 60).sort((a2, b2) => a2 - b2);
  const a = Math.floor(quantile(m, 0.1));
  const b = Math.ceil(quantile(m, 0.9));
  return a === b ? t("around minute {a}", { a }) : t("between {a} and {b} minutes", { a, b });
}
function deathPatterns(records, { champ: champ4 } = {}) {
  const recs = champ4 ? records.filter((r) => r.champ === champ4) : records;
  const deaths = recs.flatMap((r) => r.deaths.map((d) => ({ ...d, side: r.side })));
  const points = deaths.map((d) => ({ ...toMap(d.x, d.y), w: 1 }));
  const total = deaths.length;
  if (total < MIN_DEATHS) return { total, sentences: [], points };
  const sentences = [];
  const groups = /* @__PURE__ */ new Map();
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
var kdaScore = (r) => (r.kda[0] + r.kda[2]) / Math.max(1, r.kda[1]);
var goldAt = (r, m) => r.min[m] ? r.min[m].g : -Infinity;
function bestGame(records, champ4, excludeId) {
  const wins = records.filter((r) => r.champ === champ4 && r.win && r.id !== excludeId);
  if (!wins.length) return null;
  return wins.sort((a, b) => goldAt(b, 15) - goldAt(a, 15) || kdaScore(b) - kdaScore(a))[0];
}
var hasFullRunes = (r) => Boolean(r && r.runes && r.runes.primary && r.runes.sub && r.runes.perks && r.runes.perks.length === 6 && r.runes.perks.every(Boolean));
function bestRuneGame(records, champ4) {
  return bestGame(records.filter(hasFullRunes), champ4);
}
var clock = (m) => `${m}:00`;
function ghostDiff(rec, ghost) {
  if (!rec || !ghost || rec.champ !== ghost.champ) return null;
  const n = Math.min(rec.min.length, ghost.min.length);
  const perMin = [];
  for (let m = 0; m < n; m++) perMin.push({ m, cs: rec.min[m].cs - ghost.min[m].cs, g: rec.min[m].g - ghost.min[m].g });
  if (rec.min.length < 11 || ghost.min.length < 11) return { perMin, headline: null };
  const early = perMin.filter((p) => p.m >= 3 && p.m <= 15);
  const worst = early.reduce((a, b) => Math.abs(b.cs) > Math.abs(a.cs) ? b : a, early[0]);
  let headline;
  if (!worst || Math.abs(worst.cs) < 5) headline = t("You kept pace with your best game for the first 15 minutes.");
  else if (worst.cs < 0) headline = t("At {clock} you were {n} CS behind your best game.", { clock: clock(worst.m), n: -worst.cs });
  else headline = t("At {clock} you were {n} CS ahead of your best game.", { clock: clock(worst.m), n: worst.cs });
  return { perMin, headline };
}
function matchup(records, champ4, enemyChamps) {
  const mineRecs = records.filter((r) => r.champ === champ4);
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
      earlyShare: killedByDeaths.length ? killedByDeaths.filter((d) => d.t < 600).length / killedByDeaths.length : 0
    });
  }
  return { mine, vs };
}
function sessions(records) {
  const asc = [...records].sort((a, b) => a.at - b.at);
  const out = [];
  let cur = [];
  for (const r of asc) {
    const prev = cur[cur.length - 1];
    if (prev && r.at - (prev.at + prev.dur * 1e3) > SESSION_GAP_MS) {
      out.push(cur);
      cur = [];
    }
    cur.push(r);
  }
  if (cur.length) out.push(cur);
  return out;
}
function streakStats(records, losses = 2) {
  let situations = 0;
  let nextWins = 0;
  for (const s2 of sessions(records)) {
    for (let i = losses; i < s2.length; i++) {
      if (s2.slice(i - losses, i).every((r) => !r.win)) {
        situations++;
        if (s2[i].win) nextWins++;
      }
    }
  }
  return { situations, nextWins };
}
var POSITION = { top: "top", jungle: "jungle", middle: "mid", bottom: "bot", utility: "support" };
var roleFromPosition = (p) => POSITION[(p || "").toLowerCase()] || null;
function smartPick(records, ctx, facts2) {
  const taken = /* @__PURE__ */ new Set([...ctx.allies || [], ...ctx.enemies || [], ...ctx.taken || []]);
  const pool = /* @__PURE__ */ new Map();
  for (const r of records) {
    if (!pool.has(r.champ)) pool.set(r.champ, { games: 0, wins: 0, roles: {} });
    const p = pool.get(r.champ);
    p.games++;
    if (r.win) p.wins++;
    if (r.role) p.roles[r.role] = (p.roles[r.role] || 0) + 1;
  }
  const allyFacts = (ctx.allies || []).map((c) => facts2.get(c)).filter(Boolean);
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
  const out = cands.map(([champ4, p]) => {
    let score = (p.wins + 2) / (p.games + 4);
    const reasons = [t(p.wins === 1 ? "{w} win in {g} games." : "{w} wins in {g} games.", { w: p.wins, g: p.games })];
    let vsDelta = 0;
    for (const e of ctx.enemies || []) {
      const g = records.filter((r) => r.champ === champ4 && r.enemies.includes(e));
      if (g.length < MIN_MATCHUP) continue;
      const w = g.filter((r) => r.win).length;
      vsDelta += w - (g.length - w);
      if (w / g.length >= 0.6) reasons.push(t("You won {w} of {g} against {enemy}.", { w, g: g.length, enemy: `{champ:${e}}` }));
    }
    score += Math.max(-0.15, Math.min(0.15, 0.05 * vsDelta));
    const f = facts2.get(champ4);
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
    return { champ: champ4, score, reasons, w: p.wins, g: p.games };
  });
  return out.sort((a, b) => b.score - a.score).slice(0, 3);
}

// src/insights/filmroom.js
var film = { gameId: 0, mode: "game", death: -1, ghost: false, champ: 0, phase: "all" };
var MAP_SRC = "/fe/lol-match-history/map11.png";
var QUEUE = { 400: "Normal Draft", 420: "Ranked Solo/Duo", 430: "Normal Blind", 440: "Ranked Flex", 480: "Swiftplay", 490: "Quickplay" };
var SVG_NS = "http://www.w3.org/2000/svg";
var champ = (id) => data.championById.get(id) || null;
var champName = (id) => champ(id) ? champ(id).name : t("Unknown");
var champIcon = (id) => champ(id) ? champ(id).icon : `/lol-game-data/assets/v1/champion-icons/${id}.png`;
var fillChampNames = (text) => text.replace(/\{champ:(\d+)\}/g, (_, id) => champName(Number(id)));
var mmss = (t2) => `${Math.floor(t2 / 60)}:${String(Math.floor(t2 % 60)).padStart(2, "0")}`;
function ago(ms2) {
  const days = Math.floor((Date.now() - ms2) / 864e5);
  if (days <= 0) return t("today");
  if (days === 1) return t("yesterday");
  return t("{n} days ago", { n: days });
}
function s(tag, attrs = {}, ...kids) {
  const el2 = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== void 0 && v !== null && v !== false) el2.setAttribute(k, v);
  for (const k of kids.flat()) if (k) el2.append(k);
  return el2;
}
var pt = (x, y) => {
  const { u, v } = toMap(x, y);
  return [Math.round(u * 1e3), Math.round(v * 1e3)];
};
var rerender = () => {
};
function mapLayer(rec, ghostRec) {
  const overlay = s("svg", { class: "lu-map-svg", viewBox: "0 0 1000 1000", "aria-hidden": "true" });
  const lane = (pts) => s("polyline", { points: pts.map(([x, y]) => pt(x, y).join(",")).join(" ") });
  overlay.append(
    s(
      "g",
      { class: "lu-vector" },
      lane([[1300, 2e3], [1300, 13500], [12900, 13600]]),
      lane([[2e3, 1300], [13600, 1300], [13600, 12900]]),
      lane([[2e3, 2e3], [12900, 12900]]),
      s("polyline", { class: "lu-vector-river", points: [[2600, 12300], [7400, 7400], [12300, 2600]].map(([x, y]) => pt(x, y).join(",")).join(" ") })
    )
  );
  overlay.append(
    s(
      "defs",
      {},
      s("radialGradient", { id: "lu-heat" }, s("stop", { offset: "0%", "stop-color": "var(--lu-heat)", "stop-opacity": "1" }), s("stop", { offset: "100%", "stop-color": "var(--lu-heat)", "stop-opacity": "0" }))
    )
  );
  if (film.mode === "deaths") {
    const deaths = scopedRecords().flatMap((r) => r.deaths);
    const op = Math.max(0.07, Math.min(0.35, 14 / Math.max(1, deaths.length)));
    const g = s("g", { class: "lu-heat" });
    for (const d of deaths) {
      const [x, y] = pt(d.x, d.y);
      g.append(s("circle", { cx: x, cy: y, r: 46, fill: "url(#lu-heat)", "fill-opacity": op.toFixed(3) }));
    }
    for (const d of deaths) {
      const [x, y] = pt(d.x, d.y);
      g.append(s("circle", { class: "lu-heat-dot", cx: x, cy: y, r: 2.2 }));
    }
    overlay.append(g);
    return overlay;
  }
  if (!rec) return overlay;
  const route = rec.min.slice(1).map((m) => pt(m.x, m.y));
  if (ghostRec) {
    const gr = ghostRec.min.slice(1, rec.min.length).map((m) => pt(m.x, m.y));
    overlay.append(s("polyline", { class: "lu-ghost-line", points: gr.map((p) => p.join(",")).join(" ") }));
    gr.forEach(([x, y], i) => overlay.append(s("circle", { class: "lu-ghost-dot", cx: x, cy: y, r: 5 }, s("title", {}, document.createTextNode(`Best game, ${i + 1}:00`)))));
  }
  overlay.append(s("polyline", { class: "lu-route-line", points: route.map((p) => p.join(",")).join(" ") }));
  route.forEach(([x, y], i) => overlay.append(s("circle", { class: "lu-route-dot", cx: x, cy: y, r: 4 }, s("title", {}, document.createTextNode(`${i + 1}:00`)))));
  const sel = rec.deaths[film.death];
  if (sel) {
    const g = s("g", { class: "lu-snap" });
    for (const p of sel.snap || []) {
      const [x, y] = pt(p.x, p.y);
      g.append(
        s("rect", { x: x - 26, y: y - 26, width: 52, height: 52, class: p.ally ? "lu-snap-ally" : "lu-snap-enemy" }),
        s("image", { href: champIcon(p.champ), x: x - 24, y: y - 24, width: 48, height: 48 }, s("title", {}, document.createTextNode(`${champName(p.champ)}, ${p.ally ? t("ally") : t("enemy")}`)))
      );
    }
    overlay.append(g);
  }
  const placed = [];
  const slots = [[24, -14], [24, 34], [-90, -14], [-90, 34], [24, 70], [-90, 70]];
  rec.deaths.forEach((d, i) => {
    const [x, y] = pt(d.x, d.y);
    const on = i === film.death;
    const [lx, ly] = slots.find(([dx, dy]) => placed.every(([px, py]) => Math.abs(px - (x + dx)) > 80 || Math.abs(py - (y + dy)) > 30)) || slots[0];
    placed.push([x + lx, y + ly]);
    const g = s(
      "g",
      { class: "lu-death" + (on ? " is-on" : ""), transform: `translate(${x} ${y})`, tabindex: "-1" },
      s("circle", { r: 20, class: "lu-death-hit" }),
      s("path", { d: "M-10 -10 L10 10 M10 -10 L-10 10", class: "lu-death-x" }),
      s("text", { x: lx, y: ly, class: "lu-death-t" }, document.createTextNode(mmss(d.t)))
    );
    g.addEventListener("click", () => {
      film.death = on ? -1 : i;
      rerender();
    });
    overlay.append(g);
  });
  return overlay;
}
function mapView(rec, ghostRec) {
  const img = h("img", { class: "lu-map-img", src: MAP_SRC, alt: "", draggable: "false" });
  const wrap2 = h("div", { class: "lu-map" }, img, mapLayer(rec, ghostRec));
  img.addEventListener("error", () => wrap2.classList.add("is-vector"), { once: true });
  return wrap2;
}
function strip(rec, ghostRec) {
  const useGhost = ghostRec && film.ghost;
  const series = useGhost ? (ghostDiff(rec, ghostRec) || { perMin: [] }).perMin.map((p) => p.cs) : rec.oppMin ? rec.min.map((m, i) => m.g - (rec.oppMin[i] ? rec.oppMin[i].g : m.g)) : null;
  if (film.mode === "deaths") return null;
  if (!series || series.length < 3) {
    return h("div", { class: "lu-strip is-empty" }, h("span", { class: "lu-strip-label" }, rec.oppMin ? "" : "No clear lane opponent in this game, so there is no lane comparison."));
  }
  const max = Math.max(useGhost ? 20 : 1e3, ...series.map(Math.abs));
  const n = series.length - 1;
  const X = (i) => i / n * 1e3;
  const Y = (v) => 50 - v / max * 44;
  const line = series.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const area = `0,50 ${line} 1000,50`;
  const chart = s(
    "svg",
    { class: "lu-strip-svg", viewBox: "0 0 1000 100", preserveAspectRatio: "none", "aria-hidden": "true" },
    s("defs", {}, s("clipPath", { id: "lu-up" }, s("rect", { x: 0, y: 0, width: 1e3, height: 50 })), s("clipPath", { id: "lu-down" }, s("rect", { x: 0, y: 50, width: 1e3, height: 50 }))),
    s("polygon", { points: area, class: "lu-strip-up", "clip-path": "url(#lu-up)" }),
    s("polygon", { points: area, class: "lu-strip-down", "clip-path": "url(#lu-down)" }),
    s("line", { x1: 0, x2: 1e3, y1: 50, y2: 50, class: "lu-strip-zero" }),
    s("polyline", { points: line, class: "lu-strip-line" })
  );
  const ticks = [];
  for (let m = 5; m < series.length; m += 5) ticks.push(h("span", { style: { left: `${m / n * 100}%` } }, `${m}`));
  const label = useGhost ? t("CS against your best game") : t("Gold against {champ}", { champ: champName(rec.opp.champ) });
  return h(
    "div",
    { class: "lu-strip" },
    h("div", { class: "lu-strip-head" }, h("span", { class: "lu-strip-label" }, label), h("span", { class: "lu-strip-legend" }, h("i", { class: "is-up" }), t("ahead"), h("i", { class: "is-down" }), t("behind"))),
    h("div", { class: "lu-strip-chart" }, chart, h("div", { class: "lu-strip-ticks" }, ticks))
  );
}
function laneSentence(rec) {
  if (!rec.oppMin) return null;
  const diff = rec.min.map((m, i) => m.g - (rec.oppMin[i] ? rec.oppMin[i].g : m.g));
  const name2 = champName(rec.opp.champ);
  const parts = [];
  if (diff.length > 10) {
    const d = Math.round(diff[10] / 10) * 10;
    if (Math.abs(d) < 150) parts.push(t("At 10:00 you were even with {name}.", { name: name2 }));
    else parts.push(t(d > 0 ? "At 10:00 you were {n} gold ahead of {name}." : "At 10:00 you were {n} gold behind {name}.", { n: fmt(Math.abs(d)), name: name2 }));
  }
  let flip = -1;
  for (let i = diff.length - 1; i > 10; i--) {
    if (Math.sign(diff[i]) !== Math.sign(diff[i - 1]) && diff[i] !== 0) {
      flip = i;
      break;
    }
  }
  if (flip > 0) parts.push(diff[flip] > 0 ? t("You took the lead at {m}:00 and kept it.", { m: flip }) : t("{name} took the lead at {m}:00.", { name: name2, m: flip }));
  return parts.join(" ");
}
function deathRow(d, i) {
  const others = d.attackers - 1;
  const count = t(["", "one other", "two others", "three others", "four others"][others] || "{n} others", { n: others });
  const who = others ? t("{killer} and {count}", { killer: champName(d.killer), count }) : `${champName(d.killer)}, ${t("alone")}`;
  const note = !d.allyNear ? t("No teammate nearby.") : "";
  return h(
    "button",
    {
      class: "lu-drow" + (i === film.death ? " is-on" : ""),
      "aria-pressed": i === film.death ? "true" : "false",
      onclick: () => {
        film.death = film.death === i ? -1 : i;
        rerender();
      }
    },
    h("span", { class: "lu-drow-t" }, mmss(d.t)),
    h("img", { class: "lu-drow-icon", src: champIcon(d.killer), alt: "" }),
    h("span", { class: "lu-drow-text" }, h("span", null, who), note ? h("small", null, note) : null),
    d.attackers >= 2 ? h("span", { class: "lu-drow-odds" }, `${d.attackers} vs 1`) : null
  );
}
function thisGameStory(rec, ghostRec, ghostInfo) {
  const lane = laneSentence(rec);
  return [
    h(
      "div",
      { class: "lu-film-head" },
      h("h2", { class: "lu-film-result" + (rec.win ? " is-win" : "") }, rec.win ? t("Victory") : t("Defeat")),
      h("p", { class: "lu-film-meta" }, [champName(rec.champ), mmss(rec.dur), t(QUEUE[rec.queue] || "Summoner's Rift"), ago(rec.at)].join("  \xB7  ")),
      h("p", { class: "lu-film-kda" }, `${rec.kda[0]} / ${rec.kda[1]} / ${rec.kda[2]}`)
    ),
    lane ? h("p", { class: "lu-film-lane" }, lane) : null,
    ghostRec ? h(
      "label",
      { class: "lu-toggle lu-ghost-toggle" },
      h("input", { type: "checkbox", checked: film.ghost, onchange: (e) => (film.ghost = e.target.checked, rerender()) }),
      h("span", { class: "lu-toggle-box" }),
      t("Compare with your best {champ} game", { champ: champName(rec.champ) })
    ) : null,
    film.ghost && ghostInfo && ghostInfo.headline ? h("p", { class: "lu-film-ghost" }, ghostInfo.headline) : null,
    h("h3", { class: "lu-group-title" }, rec.deaths.length ? `${t("Deaths")} (${rec.deaths.length})` : t("Deaths")),
    rec.deaths.length ? h("div", { class: "lu-drows" }, rec.deaths.map(deathRow)) : h("p", { class: "lu-empty-small" }, t("You did not die this game.")),
    h(
      "div",
      { class: "lu-actions" },
      h("button", { class: "lu-btn lu-btn-quiet", onclick: (e) => watchReplay(rec, e.currentTarget) }, svg(icons.play), t("Watch replay"))
    )
  ];
}
var phaseOk = (t2) => film.phase === "all" || (film.phase === "laning" ? t2 < 840 : film.phase === "mid" ? t2 >= 840 && t2 <= 1500 : t2 > 1500);
function scopedRecords() {
  return history.records.filter((r) => !film.champ || r.champ === film.champ).map((r) => ({ ...r, deaths: r.deaths.filter((d) => phaseOk(d.t)) }));
}
function seg(options, value, onPick, label) {
  return h(
    "div",
    { class: "lu-seg", role: "radiogroup", "aria-label": label },
    options.map(
      ([v, text]) => h("button", { class: "lu-seg-btn" + (v === value ? " is-on" : ""), role: "radio", "aria-checked": v === value ? "true" : "false", onclick: () => onPick(v) }, text)
    )
  );
}
function deathMapStory() {
  const recs = history.records;
  const byChamp = /* @__PURE__ */ new Map();
  recs.forEach((r) => byChamp.set(r.champ, (byChamp.get(r.champ) || 0) + 1));
  const top = [...byChamp.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => [c, champName(c)]);
  const sel = scopedRecords();
  const pat = deathPatterns(sel);
  return [
    h("div", { class: "lu-film-head" }, h("h2", { class: "lu-film-result" }, t("Death Map")), h("p", { class: "lu-film-meta" }, t("{n} deaths in {g} games", { n: pat.total, g: sel.length }))),
    h("div", { class: "lu-film-filters" }, seg([[0, t("All champions")], ...top], film.champ, (v) => (film.champ = v, rerender()), "Champion"), seg([["all", t("Whole game")], ["laning", t("Laning")], ["mid", t("Mid game")], ["late", t("Late")]], film.phase, (v) => (film.phase = v, rerender()), "Phase")),
    pat.sentences.length ? h("div", { class: "lu-film-insights" }, pat.sentences.map((t2) => h("p", null, t2))) : h("p", { class: "lu-empty" }, t("Lumen needs at least 15 deaths to see a pattern. This selection has {n}.", { n: pat.total }))
  ];
}
async function watchReplay(rec, btn) {
  btn.disabled = true;
  const body2 = { componentType: "replay-button_match-history" };
  const first = rec.deaths[film.death] || rec.deaths[0];
  toast(t("Getting the replay ready.") + (first ? " " + t(film.death >= 0 ? "Jump to {t} for this death." : "Jump to {t} for your first death.", { t: mmss(first.t) }) : ""));
  await send("POST", `/lol-replays/v1/rofls/${rec.id}/download/graceful`, body2);
  for (let i = 0; i < 30; i++) {
    const meta = await get(`/lol-replays/v1/metadata/${rec.id}`, null);
    if (meta && meta.state === "watch") break;
    if (meta && /lost|incompatible|error|unsupported/i.test(meta.state || "")) {
      toast(t("This replay is not available any more. Replays expire with each patch."), true);
      btn.disabled = false;
      return;
    }
    await new Promise((r) => setTimeout(r, 1e3));
  }
  const ok = await send("POST", `/lol-replays/v1/rofls/${rec.id}/watch`, body2);
  if (!ok) toast(t("The client could not start the replay. Try again from Match History."), true);
  btn.disabled = false;
}
function toast(msg, isError) {
  const T = window.Toast;
  if (T) return isError ? T.error(msg) : T.success(msg);
  console.log("[Lumen]", msg);
}
function gameRail() {
  return h(
    "div",
    { class: "lu-rail" },
    h(
      "div",
      { class: "lu-film-tabs" },
      seg([["game", t("Games")], ["deaths", t("Death Map")]], film.mode, (v) => (film.mode = v, film.death = -1, rerender()), t("Film Room view"))
    ),
    h(
      "div",
      { class: "lu-rail-list", role: "listbox", "aria-label": "Your games" },
      history.records.map(
        (r) => h(
          "button",
          {
            class: "lu-champ lu-game" + (r.id === film.gameId && film.mode === "game" ? " is-active" : ""),
            role: "option",
            "aria-selected": r.id === film.gameId ? "true" : "false",
            onclick: () => {
              film.gameId = r.id;
              film.mode = "game";
              film.death = -1;
              rerender();
            }
          },
          h("img", { src: champIcon(r.champ), alt: "", loading: "lazy" }),
          h("span", { class: "lu-champ-name" }, h("span", { class: r.win ? "lu-win" : "lu-loss" }, r.win ? t("Victory") : t("Defeat")), h("small", null, ago(r.at))),
          h("span", { class: "lu-champ-count" }, `${r.kda[0]}/${r.kda[1]}/${r.kda[2]}`)
        )
      )
    )
  );
}
function emptyState() {
  const p = history.progress;
  let msg;
  if (history.syncing) msg = p.total ? t("Reading your last games. {done} of {total} done.", { done: p.done, total: p.total }) : t("Looking for your recent games.");
  else if (history.lastError) msg = t("Lumen could not read your match history right now. It tries again after your next game.");
  else msg = t("No Summoner's Rift games found yet. Play one and Lumen builds your Film Room from it.");
  return h(
    "div",
    { class: "lu-body is-solo" },
    h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, "Film Room"),
      h("p", { class: "lu-empty" }, msg),
      !history.syncing ? h("div", { class: "lu-actions" }, h("button", { class: "lu-btn", onclick: () => syncHistory({ reason: "button" }) }, "Read my games")) : null
    )
  );
}
function currentFilmRecord() {
  return recordById(film.gameId) || history.records[0] || null;
}
function filmRoomView(onChange) {
  rerender = onChange;
  if (!history.records.length) return emptyState();
  const rec = currentFilmRecord();
  if (rec && film.gameId !== rec.id) film.gameId = rec.id;
  const ghostRec = rec && rec.min.length >= 11 ? bestGame(history.records, rec.champ, rec.id) : null;
  if (!ghostRec) film.ghost = false;
  const ghostInfo = ghostRec ? ghostDiff(rec, ghostRec) : null;
  const story = film.mode === "deaths" ? deathMapStory() : thisGameStory(rec, ghostRec, ghostInfo);
  const main = h(
    "div",
    { class: "lu-film-main" + (film.mode === "deaths" ? " is-deaths" : "") },
    mapView(rec, film.ghost ? ghostRec : null),
    h("div", { class: "lu-film-story" }, story),
    strip(rec, film.ghost ? ghostRec : null)
  );
  sizeMap(main);
  return h("div", { class: "lu-body lu-film" }, gameRail(), main);
}
function sizeMap(main) {
  const apply2 = () => {
    if (!main.isConnected) return;
    const map = main.querySelector(".lu-map");
    const hgt = map ? Math.round(map.getBoundingClientRect().height) : 0;
    if (hgt > 0) main.style.setProperty("--lu-map", `${hgt}px`);
  };
  requestAnimationFrame(() => requestAnimationFrame(apply2));
  if (!sizeMap.bound) {
    sizeMap.bound = true;
    window.addEventListener("resize", () => document.querySelectorAll(".lu-film-main").forEach((m) => {
      const map = m.querySelector(".lu-map");
      if (map) m.style.setProperty("--lu-map", `${Math.round(map.getBoundingClientRect().height)}px`);
    }));
  }
}

// src/vault.js
var ui = {
  open: false,
  view: "collection",
  // collection | wishlist | sales
  championId: 0,
  skinId: 0,
  // detail open when set
  query: "",
  owned: "all",
  // all | owned | missing  (collection filter, kept while switching champions)
  settingsOpen: false,
  el: null,
  lastFocus: null
};
function euro(rp) {
  const rate = getSettings().euroPer1000Rp;
  if (!rate || !rp) return "";
  return t("about \u20AC{v}", { v: (rp / 1e3 * rate).toFixed(2) });
}
function dealOf(skin) {
  if (skin.owned) return null;
  if (skin.offer && (!skin.sale || skin.offer.cost <= skin.sale.cost)) {
    return { kind: "Your Shop", cost: skin.offer.cost, original: skin.offer.original, endDate: skin.offer.endDate };
  }
  if (skin.sale) return { kind: "Sale", cost: skin.sale.cost, original: skin.sale.original, endDate: skin.sale.endDate };
  return null;
}
function pct(deal) {
  if (!deal || !deal.original) return "";
  return `\u2212${Math.round((1 - deal.cost / deal.original) * 100)}%`;
}
function shardHint(skin) {
  if (!skin.shard) return null;
  const need = skin.shard.essence;
  const have = data.wallet.orange;
  if (need && typeof have === "number") {
    return have >= need ? t("You have a shard. Upgrade for {n} orange essence, you have enough.", { n: fmt(need) }) : t("You have a shard. Upgrade needs {n} orange essence, you have {have}.", { n: fmt(need), have: fmt(have) });
  }
  return t("You have a shard of this skin in your loot.");
}
function stateLine(skin) {
  if (skin.isBase) return h("span", { class: "lu-state is-muted" }, t("Default"));
  if (skin.owned) return h("span", { class: "lu-state is-owned" }, svg(icons.check), t("Owned"));
  const deal = dealOf(skin);
  if (deal) {
    return [
      h("span", { class: "lu-state is-deal" }, `${fmt(deal.cost)} RP`),
      h("s", { class: "lu-was" }, fmt(deal.original))
    ];
  }
  if (skin.price) return h("span", { class: "lu-state" }, `${fmt(skin.price.cost)} ${skin.price.currency}`);
  return h("span", { class: "lu-state is-muted" }, skin.legacy ? t("Legacy") : t("Not in store"));
}
function heartButton(skin, extraClass = "") {
  if (skin.owned || skin.isBase) return null;
  const on = isWished(skin.id);
  return h(
    "button",
    {
      class: `lu-heart ${extraClass}${on ? " is-on" : ""}`,
      "aria-pressed": on ? "true" : "false",
      "aria-label": on ? t("Remove {skin} from wishlist", { skin: skin.name }) : t("Add {skin} to wishlist", { skin: skin.name }),
      title: on ? t("Remove from wishlist") : t("Add to wishlist"),
      onclick: (e) => {
        e.stopPropagation();
        toggleWish(skin.id);
      }
    },
    svg(on ? icons.heartFill : icons.heart)
  );
}
function skinCard(skin) {
  const deal = dealOf(skin);
  return h(
    "div",
    {
      class: "lu-skin" + (skin.owned ? " is-owned" : "") + (deal ? " has-deal" : ""),
      role: "button",
      tabindex: "0",
      "aria-label": `${skin.name}, ${skin.owned ? t("owned") : t("not owned")}`,
      onclick: () => openDetail(skin),
      onkeydown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetail(skin);
        }
      }
    },
    h(
      "div",
      { class: "lu-skin-art" },
      h("img", { src: skin.card, alt: "", loading: "lazy", decoding: "async" }),
      deal ? h("span", { class: "lu-flag" }, deal.kind === "Your Shop" ? t("Your Shop") : pct(deal)) : null,
      skin.shard ? h("span", { class: "lu-shard-pip", title: t("Shard in your loot") }, svg(icons.shard)) : null,
      heartButton(skin, "on-art")
    ),
    h("div", { class: "lu-skin-name" }, skin.isBase ? t("{champ}, default", { champ: skin.champion }) : skin.name),
    h("div", { class: "lu-skin-state" }, stateLine(skin))
  );
}
function topBar() {
  const wishCount = wishIds().filter((id) => data.skinById.has(id) && !data.skinById.get(id).owned).length;
  const saleCount = data.sales.length + countOffers();
  const tab = (id, label, count) => h(
    "button",
    {
      class: "lu-tab" + (ui.view === id ? " is-active" : ""),
      role: "tab",
      "aria-selected": ui.view === id ? "true" : "false",
      onclick: () => setView(id)
    },
    label,
    count ? h("span", { class: "lu-tab-count" }, String(count)) : null
  );
  const w = data.wallet;
  const wallet = [
    typeof w.rp === "number" ? `${fmt(w.rp)} RP` : null,
    typeof w.orange === "number" ? t("{n} orange essence", { n: fmt(w.orange) }) : null
  ].filter(Boolean);
  return h(
    "header",
    { class: "lu-top" },
    h("div", { class: "lu-brand" }, svg(icons.mark), h("span", null, "Lumen")),
    h("nav", { class: "lu-tabs", role: "tablist" }, tab("collection", t("Collection")), tab("wishlist", t("Wishlist"), wishCount), tab("sales", t("Deals"), saleCount), tab("film", t("Film Room"))),
    h("div", { class: "lu-wallet" }, wallet.join("   ")),
    h(
      "button",
      { class: "lu-iconbtn" + (ui.settingsOpen ? " is-on" : ""), "aria-label": t("Settings"), "aria-expanded": ui.settingsOpen ? "true" : "false", onclick: () => (ui.settingsOpen = !ui.settingsOpen, render2()) },
      svg(icons.gear)
    ),
    h("button", { class: "lu-iconbtn", "aria-label": t("Close Lumen"), onclick: closeVault }, svg(icons.close))
  );
}
function countOffers() {
  let n = 0;
  for (const s2 of data.skinById.values()) if (s2.offer && !s2.sale) n++;
  return n;
}
function rail() {
  const q = ui.query.trim().toLowerCase();
  const champs = data.champions.filter((c) => !q || c.name.toLowerCase().includes(q));
  const wished = new Set(wishIds().map((id) => Math.floor(id / 1e3)));
  const input = h("input", {
    class: "lu-search",
    type: "search",
    placeholder: t("Find a champion"),
    value: ui.query,
    "aria-label": t("Find a champion"),
    oninput: (e) => {
      ui.query = e.target.value;
      const pos = e.target.selectionStart;
      renderRailOnly();
      const again = ui.el.querySelector(".lu-search");
      again.focus();
      again.setSelectionRange(pos, pos);
    },
    onkeydown: (e) => {
      if (e.key === "Enter" && champs[0]) selectChampion(champs[0].id);
    }
  });
  return h(
    "div",
    { class: "lu-rail" },
    h("label", { class: "lu-search-wrap" }, svg(icons.search), input),
    h(
      "div",
      { class: "lu-rail-list", role: "listbox", "aria-label": t("Champions") },
      champs.length ? champs.map(
        (c) => h(
          "button",
          {
            class: "lu-champ" + (c.id === ui.championId ? " is-active" : ""),
            role: "option",
            "aria-selected": c.id === ui.championId ? "true" : "false",
            onclick: () => selectChampion(c.id)
          },
          h("img", { src: c.icon, alt: "", loading: "lazy" }),
          h("span", { class: "lu-champ-name" }, c.name),
          wished.has(c.id) ? h("span", { class: "lu-champ-wish", title: t("Has wishlisted skins") }, svg(icons.heartFill)) : null,
          h("span", { class: "lu-champ-count" }, `${c.ownedCount}/${c.totalCount}`)
        )
      ) : h("p", { class: "lu-empty-small" }, t("No champion matches \u201C{q}\u201D.", { q: ui.query }))
    )
  );
}
function collectionMain() {
  const c = data.championById.get(ui.championId);
  if (!c) return h("div", { class: "lu-main" }, h("p", { class: "lu-empty" }, t("Pick a champion on the left.")));
  const missing2 = c.totalCount - c.ownedCount;
  const deals = c.skins.filter((s2) => dealOf(s2)).length;
  const sentence = [
    t("{n} of {total} skins owned.", { n: c.ownedCount, total: c.totalCount }),
    missing2 && c.completeCost ? t("{n} RP to complete", { n: fmt(c.completeCost) }) + (euro(c.completeCost) ? ` (${euro(c.completeCost)})` : "") + "." : missing2 ? "" : t("Complete collection."),
    deals ? t("{n} on sale right now.", { n: deals }) : ""
  ].filter(Boolean).join(" ");
  const skins = c.skins.filter((s2) => ui.owned === "owned" ? s2.owned && !s2.isBase : ui.owned === "missing" ? !s2.owned : true);
  const empty = ui.owned === "owned" ? t("You don\u2019t own a {champ} skin yet. Switch to \u201CNot owned\u201D to see what\u2019s out there.", { champ: c.name }) : t("You own every {champ} skin. Switch to \u201COwned\u201D to see them.", { champ: c.name });
  return h(
    "div",
    { class: "lu-main" },
    h(
      "div",
      { class: "lu-head" },
      h("div", null, h("h2", { class: "lu-title" }, c.name), h("p", { class: "lu-sub" }, sentence)),
      h(
        "div",
        { class: "lu-seg", role: "radiogroup", "aria-label": t("Show skins") },
        [
          ["all", "All"],
          ["owned", `${t("Owned")} ${c.ownedCount}`],
          ["missing", `${t("Not owned")} ${c.totalCount - c.ownedCount}`]
        ].map(
          ([v, label]) => h(
            "button",
            { class: "lu-seg-btn" + (ui.owned === v ? " is-on" : ""), role: "radio", "aria-checked": ui.owned === v ? "true" : "false", onclick: () => (ui.owned = v, render2()) },
            label
          )
        )
      )
    ),
    skins.length ? h("div", { class: "lu-grid" }, skins.map(skinCard)) : h("p", { class: "lu-empty" }, empty)
  );
}
function detail() {
  const skin = data.skinById.get(ui.skinId);
  if (!skin) return null;
  const s2 = getSettings();
  const deal = dealOf(skin);
  const media = s2.video && skin.video ? h("video", { class: "lu-hero-media", src: skin.video, poster: skin.splash, muted: true, loop: true, autoplay: true, playsinline: true }) : h("img", { class: "lu-hero-media", src: skin.splash, alt: "" });
  if (media.tagName === "VIDEO") media.muted = true;
  const paths = [];
  if (skin.owned && !skin.isBase) paths.push(h("p", { class: "lu-path is-owned" }, svg(icons.check), t("In your collection.")));
  if (deal) {
    paths.push(
      h(
        "p",
        { class: "lu-path is-deal" },
        svg(icons.tag),
        t(deal.kind === "Your Shop" ? "Your Shop offer: {cost} RP instead of {was}." : "On sale: {cost} RP instead of {was}.", { cost: fmt(deal.cost), was: fmt(deal.original) }),
        deal.endDate && timeLeft(deal.endDate) ? h("span", { class: "lu-path-note" }, ` ${timeLeft(deal.endDate)}.`) : null
      )
    );
  } else if (!skin.owned && skin.price) {
    paths.push(h("p", { class: "lu-path" }, t("{cost} {cur} in the store", { cost: fmt(skin.price.cost), cur: skin.price.currency }) + (euro(skin.price.cost) ? `, ${euro(skin.price.cost)}` : "") + "."));
  } else if (!skin.owned && !skin.isBase) {
    paths.push(h("p", { class: "lu-path is-muted" }, skin.legacy ? t("Legacy skin, not in the store right now.") : t("Not in the store right now.")));
  }
  const hint = shardHint(skin);
  if (hint) paths.push(h("p", { class: "lu-path is-shard" }, svg(icons.shard), hint));
  if (skin.permanentInLoot) paths.push(h("p", { class: "lu-path is-shard" }, svg(icons.shard), "A permanent copy is waiting in your loot."));
  const on = isWished(skin.id);
  const actions = h(
    "div",
    { class: "lu-actions" },
    !skin.owned && !skin.isBase ? h(
      "button",
      { class: "lu-btn" + (on ? " is-on" : ""), "aria-pressed": on ? "true" : "false", onclick: () => toggleWish(skin.id) },
      svg(on ? icons.heartFill : icons.heart),
      on ? t("On your wishlist") : t("Add to wishlist")
    ) : null,
    skin.owned ? h(
      "button",
      {
        class: "lu-btn",
        onclick: async (e) => {
          const btn = e.currentTarget;
          btn.disabled = true;
          const ok = await send("POST", "/lol-summoner/v1/current-summoner/summoner-profile", { key: "backgroundSkinId", value: skin.id });
          btn.disabled = false;
          toast2(ok ? t("{skin} is now your profile background.", { skin: skin.name }) : t("The client did not accept the profile background. Try again from your profile."), !ok);
        }
      },
      svg(icons.image),
      t("Use as profile background")
    ) : null,
    h("button", { class: "lu-btn lu-btn-quiet", onclick: closeDetail }, t("Back to skins"))
  );
  return h(
    "section",
    { class: "lu-detail", "aria-label": skin.name },
    media,
    h("div", { class: "lu-hero-fade" }),
    h(
      "div",
      { class: "lu-hero-info" },
      h("h2", { class: "lu-hero-name" }, skin.isBase ? skin.champion : skin.name),
      h("p", { class: "lu-hero-meta" }, [skin.champion, skin.line, skin.rarity, skin.chromas ? t("{n} chromas", { n: skin.chromas }) : null].filter(Boolean).join("  \xB7  ")),
      skin.description ? h("p", { class: "lu-hero-desc" }, skin.description) : null,
      h("div", { class: "lu-paths" }, paths),
      actions
    )
  );
}
function wishlistMain() {
  const items2 = wishIds().map((id) => data.skinById.get(id)).filter((s2) => s2 && !s2.owned);
  if (!items2.length) {
    return h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, t("Wishlist")),
      h("p", { class: "lu-empty" }, t("Nothing here yet. Tap the heart on any skin, in the Vault or in champ select, and Lumen tells you when it gets cheaper."))
    );
  }
  items2.sort((a, b) => Number(Boolean(dealOf(b))) - Number(Boolean(dealOf(a))) || Number(Boolean(b.shard)) - Number(Boolean(a.shard)) || a.champion.localeCompare(b.champion));
  const full = items2.reduce((n, s2) => n + (s2.price && s2.price.currency === "RP" ? s2.price.cost : 0), 0);
  const now = items2.reduce((n, s2) => n + (s2.bestCost || 0), 0);
  const deals = items2.filter((s2) => dealOf(s2)).length;
  const sentence = [
    t(items2.length === 1 ? "1 skin, {rp} RP at full price" : "{n} skins, {rp} RP at full price", { n: items2.length, rp: fmt(full) }) + (euro(full) ? ` (${euro(full)})` : "") + ".",
    deals ? t("{rp} RP if you buy at today\u2019s prices.", { rp: fmt(now) }) : t("Nothing on sale this week.")
  ].join(" ");
  return h(
    "div",
    { class: "lu-main lu-main-solo" },
    h("div", { class: "lu-head" }, h("div", null, h("h2", { class: "lu-title" }, t("Wishlist")), h("p", { class: "lu-sub" }, sentence))),
    h(
      "ol",
      { class: "lu-rows" },
      items2.map((s2) => {
        const deal = dealOf(s2);
        const why = deal ? `${deal.kind === "Your Shop" ? t("In Your Shop") : t("On sale")}${timeLeft(deal.endDate) ? `, ${timeLeft(deal.endDate)}` : ""}` : s2.shard ? t("Shard in your loot") : s2.price ? t("Full price") : t("Not in the store right now");
        return h(
          "li",
          { class: "lu-row" + (deal ? " has-deal" : "") },
          h("button", { class: "lu-row-hit", "aria-label": t("Open {skin}", { skin: s2.name }), onclick: () => (ui.championId = s2.championId, setView("collection"), openDetail(s2)) }),
          h("img", { class: "lu-row-art", src: s2.tile, alt: "", loading: "lazy" }),
          h("div", { class: "lu-row-text" }, h("div", { class: "lu-row-name" }, s2.name), h("div", { class: "lu-row-why" + (deal ? " is-deal" : s2.shard ? " is-shard" : "") }, why)),
          h("div", { class: "lu-row-price" }, stateLine(s2)),
          heartButton(s2, "in-row")
        );
      })
    )
  );
}
function salesMain() {
  const all = [...data.skinById.values()].filter((s2) => dealOf(s2));
  if (!all.length) {
    return h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, t("Deals")),
      h("p", { class: "lu-empty" }, t("The client reports no skin sales for you right now. Weekly sales usually change on Mondays."))
    );
  }
  const wished = all.filter((s2) => isWished(s2.id));
  const mains = all.filter((s2) => !isWished(s2.id) && (data.championById.get(s2.championId) || {}).mastery > 0);
  const rest = all.filter((s2) => !wished.includes(s2) && !mains.includes(s2));
  const byMastery = (a, b) => (data.championById.get(b.championId).mastery || 0) - (data.championById.get(a.championId).mastery || 0);
  mains.sort(byMastery);
  const group = (title, list) => list.length ? h("section", { class: "lu-group" }, h("h3", { class: "lu-group-title" }, title), h("div", { class: "lu-grid" }, list.map(skinCard))) : null;
  const end = all.map((s2) => dealOf(s2).endDate).filter(Boolean).sort()[0];
  return h(
    "div",
    { class: "lu-main lu-main-solo" },
    h("div", { class: "lu-head" }, h("div", null, h("h2", { class: "lu-title" }, t("Deals")), h("p", { class: "lu-sub" }, t("{n} skins discounted for you.", { n: all.length }) + (end && timeLeft(end) ? " " + t("The first ones end: {left}.", { left: timeLeft(end) }) : "")))),
    group(t("From your wishlist"), wished),
    group(t("For champions you play"), mains),
    group(t("Everything else"), rest)
  );
}
function settingsPanel() {
  if (!ui.settingsOpen) return null;
  const s2 = getSettings();
  const row = (key, label, note) => h(
    "label",
    { class: "lu-setting" },
    h("input", { type: "checkbox", checked: s2[key], onchange: (e) => setSetting(key, e.target.checked) }),
    h("span", { class: "lu-toggle-box" }),
    h("span", { class: "lu-setting-text" }, h("span", null, label), note ? h("small", null, note) : null)
  );
  const select = (key, options, after) => h(
    "select",
    {
      class: "lu-select",
      "aria-label": key,
      onchange: (e) => {
        setSetting(key, Number(e.target.value));
        if (after) after();
      }
    },
    options.map(([v, label]) => h("option", { value: String(v), selected: s2[key] === v }, label))
  );
  return h(
    "div",
    { class: "lu-settings", role: "dialog", "aria-label": t("Lumen settings") },
    row("stage", t("Reactive champ select"), t("Splash stage and skin card while you pick.")),
    row("motion", t("Motion"), t("Slow drift and parallax on the stage.")),
    row("video", t("Animated splashes"), t("Plays the client\u2019s video where a skin has one.")),
    row("saleAlerts", t("Deal alerts"), t("A notice when a wishlisted skin gets cheaper.")),
    row("launcher", t("Lumen button"), t("Ctrl+Shift+L always opens Lumen.")),
    h(
      "div",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Mode selector")), h("small", null, hiddenCount() ? t("{n} items hidden. Customize them in the mode selector.", { n: hiddenCount() }) : t("Nothing hidden. Use \u201CCustomize\u201D in the mode selector."))),
      hiddenCount() ? h("button", { class: "lu-btn lu-btn-quiet", onclick: () => (resetModeSelect(), render2()) }, t("Show all")) : null
    ),
    h("h3", { class: "lu-settings-title" }, t("Insights")),
    row("csCards", t("Champ select cards"), t("Your matchup record and picks for the draft.")),
    row("filmAuto", t("Open Film Room after games"), t("Otherwise Lumen offers it with a button.")),
    row("playerAnalysis", t("Game analysis"), t("Rank and recent form of every player once the game loads. In normal champ select only teammates the client shows by name; never in ranked champ select.")),
    s2.playerAnalysis ? row("playerAnalysisAuto", t("Open it when a game starts"), t("Otherwise open it from Lumen\u2019s command bar or the champ select panel.")) : null,
    row("tiltGuard", "Tilt Guard", t("A short break before the next queue after a losing streak. Solo queue only; in a party it just tells you.")),
    s2.tiltGuard ? h(
      "div",
      { class: "lu-setting lu-setting-field lu-setting-sub" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Break after")), h("small", null, t("Losses in a row, and how long the break lasts."))),
      select("tiltLosses", [[2, t("{n} losses", { n: 2 })], [3, t("{n} losses", { n: 3 })]]),
      select("tiltMinutes", [[3, "3 min"], [5, "5 min"], [10, "10 min"]])
    ) : null,
    h(
      "div",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Games to keep")), h("small", null, t("{n} saved on this PC. The client only shows your last 20 games, so Lumen keeps more as you play.", { n: history.records.length }))),
      select("historyWindow", [[25, "25"], [50, "50"], [100, "100"]], () => syncHistory({ reason: "window" }))
    ),
    h(
      "div",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Lumen history")), h("small", null, t("Deletes Lumen\u2019s saved game summaries. Your match history in the client stays."))),
      h("button", { class: "lu-btn lu-btn-quiet", onclick: () => clearHistory() }, t("Clear"))
    ),
    h(
      "label",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Euro per 1,000 RP")), h("small", null, t("Shows a price estimate. Leave at 0 to hide it."))),
      h("input", {
        class: "lu-number",
        type: "number",
        min: "0",
        step: "0.01",
        value: String(s2.euroPer1000Rp || 0),
        onchange: (e) => setSetting("euroPer1000Rp", Math.max(0, parseFloat(e.target.value) || 0))
      })
    )
  );
}
function body() {
  if (!data.ready) {
    return h("div", { class: "lu-body lu-loading" }, h("div", { class: "lu-rail" }, h("div", { class: "lu-skeleton lu-skeleton-rail" })), h("div", { class: "lu-main" }, h("div", { class: "lu-skeleton lu-skeleton-title" }), h("div", { class: "lu-grid" }, Array.from({ length: 8 }, () => h("div", { class: "lu-skeleton lu-skeleton-card" })))));
  }
  if (ui.view === "film") return filmRoomView(render2);
  if (ui.view === "wishlist") return h("div", { class: "lu-body is-solo" }, wishlistMain());
  if (ui.view === "sales") return h("div", { class: "lu-body is-solo" }, salesMain());
  return h("div", { class: "lu-body" }, rail(), ui.skinId ? h("div", { class: "lu-main lu-main-detail" }, detail()) : collectionMain());
}
function render2() {
  if (!ui.open) return;
  if (!ui.el) {
    ui.el = h("div", { id: "lu-vault", role: "dialog", "aria-modal": "true", "aria-label": "Lumen Vault" });
    document.body.append(ui.el);
  }
  const scroller = ui.el.querySelector(".lu-main, .lu-grid");
  const keep = scroller ? scroller.scrollTop : 0;
  fill(ui.el, h("div", { class: "lu-backdrop" }), h("div", { class: "lu-shell" }, topBar(), body(), settingsPanel()));
  const again = ui.el.querySelector(".lu-main");
  if (again && keep && !ui.skinId) again.scrollTop = keep;
  backdropFor();
}
function renderRailOnly() {
  const old = ui.el && ui.el.querySelector(".lu-rail");
  if (old) old.replaceWith(rail());
}
async function backdropFor() {
  const filmRec = ui.view === "film" ? currentFilmRecord() : null;
  const filmChamp = filmRec ? data.championById.get(filmRec.champ) : null;
  const skin = filmChamp ? filmChamp.skins.find((s2) => s2.isBase) || filmChamp.skins[0] : data.skinById.get(ui.skinId) || (data.championById.get(ui.championId) || { skins: [] }).skins.find((s2) => s2.owned && !s2.isBase) || (data.championById.get(ui.championId) || { skins: [] }).skins[0];
  const bd = ui.el && ui.el.querySelector(".lu-backdrop");
  if (!bd || !skin) return;
  bd.style.backgroundImage = `url("${skin.splash}")`;
  const pal = await paletteFor(skin.tile || skin.splash);
  if (ui.el) {
    ui.el.style.setProperty("--lu-accent", pal.accent);
    ui.el.style.setProperty("--lu-deep", pal.deep);
    ui.el.style.setProperty("--lu-glow", pal.glow);
  }
}
function setView(v) {
  ui.view = v;
  ui.skinId = 0;
  ui.settingsOpen = false;
  render2();
}
function selectChampion(id) {
  ui.championId = id;
  ui.skinId = 0;
  render2();
  const main = ui.el.querySelector(".lu-main");
  if (main) main.scrollTop = 0;
}
function openDetail(skin) {
  ui.championId = skin.championId;
  ui.skinId = skin.id;
  ui.view = "collection";
  render2();
  const back = ui.el.querySelector(".lu-detail .lu-btn");
  if (back) back.focus({ preventScroll: true });
}
function closeDetail() {
  const id = ui.skinId;
  ui.skinId = 0;
  render2();
  const card = ui.el.querySelector(`.lu-skin[aria-label^="${CSS.escape((data.skinById.get(id) || {}).name || "")}"]`);
  if (card) card.focus({ preventScroll: false });
}
function onKey(e) {
  if (!ui.open) return;
  if (e.key === "Escape") {
    e.stopPropagation();
    if (ui.settingsOpen) ui.settingsOpen = false, render2();
    else if (ui.skinId) closeDetail();
    else closeVault();
  }
}
function openVault2(opts = {}) {
  ui.lastFocus = document.activeElement;
  ui.open = true;
  if (opts.championId) ui.championId = opts.championId;
  if (opts.view) ui.view = opts.view;
  ui.skinId = opts.skinId || 0;
  if (opts.championId) ui.view = "collection";
  if (opts.gameId) {
    film.gameId = opts.gameId;
    film.mode = "game";
    ui.view = "film";
  }
  if (!data.ready) load().then(() => ensureChampion() && render2());
  ensureChampion();
  render2();
  document.addEventListener("keydown", onKey, true);
  requestAnimationFrame(() => {
    const target = ui.el && (ui.el.querySelector(".lu-detail .lu-btn") || ui.el.querySelector(".lu-search"));
    if (target) target.focus({ preventScroll: true });
  });
}
function ensureChampion() {
  if (!ui.championId && data.champions[0]) ui.championId = data.champions[0].id;
  return true;
}
function closeVault() {
  ui.open = false;
  ui.settingsOpen = false;
  document.removeEventListener("keydown", onKey, true);
  if (ui.el) ui.el.remove();
  ui.el = null;
  if (ui.lastFocus && ui.lastFocus.focus) ui.lastFocus.focus();
}
var toggleVault = () => ui.open ? closeVault() : openVault2();
function toast2(msg, isError) {
  const T = window.Toast;
  if (T) return isError ? T.error(msg) : T.success(msg);
  console.log("[Lumen]", msg);
}
var historyFrame = 0;
function initVault() {
  onData(render2);
  onHistory(() => {
    if (!ui.open || ui.view !== "film") return;
    cancelAnimationFrame(historyFrame);
    historyFrame = requestAnimationFrame(render2);
  });
  subscribe(render2);
}

// src/insights/players.js
var RANK_ORDER = ["IRON", "BRONZE", "SILVER", "GOLD", "PLATINUM", "EMERALD", "DIAMOND", "MASTER", "GRANDMASTER", "CHALLENGER"];
var APEX = /* @__PURE__ */ new Set(["MASTER", "GRANDMASTER", "CHALLENGER"]);
function rankOf(ranked) {
  const queues = (ranked && Array.isArray(ranked.queues) ? ranked.queues : []).filter((q2) => q2 && RANK_ORDER.includes(q2.tier));
  const q = queues.find((x) => x.queueType === "RANKED_SOLO_5x5") || queues.find((x) => x.queueType === "RANKED_FLEX_SR");
  if (!q) return null;
  return {
    queue: q.queueType === "RANKED_SOLO_5x5" ? "solo" : "flex",
    tier: q.tier,
    division: APEX.has(q.tier) ? "" : q.division && q.division !== "NA" ? q.division : "",
    lp: typeof q.leaguePoints === "number" ? q.leaguePoints : 0,
    order: RANK_ORDER.indexOf(q.tier)
  };
}
var ROLE = { TOP: "top", JUNGLE: "jungle", MIDDLE: "mid", MID: "mid", BOTTOM: "bot", UTILITY: "support", SUPPORT: "support" };
function roleOfGame(p) {
  const tl = p.timeline || {};
  if (tl.lane === "BOTTOM" && (tl.role === "DUO_SUPPORT" || tl.role === "SUPPORT")) return "support";
  return ROLE[tl.lane] || null;
}
function playerStats(list, champId) {
  const games = (list && list.games && Array.isArray(list.games.games) ? list.games.games : []).filter((g) => g && Array.isArray(g.participants) && g.participants[0] && g.participants[0].stats).sort((a2, b) => (b.gameCreation || 0) - (a2.gameCreation || 0));
  if (!games.length) return { games: 0, wins: 0, kda: null, champ: { games: 0, wins: 0 }, role: null, streak: 0, results: [], ids: [] };
  let k = 0, d = 0, a = 0, wins = 0;
  const champ4 = { games: 0, wins: 0 };
  const roles = /* @__PURE__ */ new Map();
  const results = [];
  for (const g of games) {
    const p = g.participants[0];
    const s2 = p.stats;
    const won = Boolean(s2.win);
    results.push(won);
    if (won) wins++;
    k += s2.kills || 0;
    d += s2.deaths || 0;
    a += s2.assists || 0;
    if (champId && p.championId === champId) {
      champ4.games++;
      if (won) champ4.wins++;
    }
    const r = roleOfGame(p);
    if (r) roles.set(r, (roles.get(r) || 0) + 1);
  }
  let streak = 0;
  for (const r of results) {
    if (streak === 0) streak = r ? 1 : -1;
    else if (streak > 0 === r) streak += r ? 1 : -1;
    else break;
  }
  const role = [...roles.entries()].sort((x, y) => y[1] - x[1])[0];
  return {
    games: games.length,
    wins,
    kda: Math.round((k + a) / Math.max(1, d) * 100) / 100,
    champ: champ4,
    role: role && role[1] >= Math.max(3, games.length * 0.4) ? role[0] : null,
    streak,
    results,
    ids: games.map((g) => g.gameId).filter(Boolean)
  };
}
function premades(players, sharedTeams = /* @__PURE__ */ new Map()) {
  const parent = new Map(players.map((p) => [p.puuid, p.puuid]));
  const find = (x) => parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x));
  const join = (x, y) => parent.set(find(x), find(y));
  const byParty = /* @__PURE__ */ new Map();
  for (const p of players) {
    if (p.partyId) {
      if (byParty.has(p.partyId)) join(p.puuid, byParty.get(p.partyId));
      else byParty.set(p.partyId, p.puuid);
    }
  }
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j];
      if (!a.games || !b.games) continue;
      const together = (a.games || []).filter((g) => (b.games || []).includes(g) && sharedTeams.get(`${g}:${a.puuid}`) === sharedTeams.get(`${g}:${b.puuid}`)).length;
      if (together >= 2) join(a.puuid, b.puuid);
    }
  }
  const groups = /* @__PURE__ */ new Map();
  for (const p of players) {
    const r = find(p.puuid);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r).push(p.puuid);
  }
  return [...groups.values()].filter((g) => g.length > 1);
}

// src/insights/lobby.js
var HIDDEN_NAME_QUEUES = /* @__PURE__ */ new Set([420, 440, 4310, 4320, 700, 720, 740, 741]);
var GROUP_COLORS = ["#c8aa6e", "#0acbe6", "#b46cff", "#e8a15a"];
var PACE = () => typeof window.__LUMEN_PACE === "number" ? window.__LUMEN_PACE : 120;
var sleep2 = (ms2) => new Promise((r) => setTimeout(r, ms2));
var lb = { el: null, key: "", players: [], groups: [], queue: 0, context: "", loading: false, me: "" };
var cache2 = /* @__PURE__ */ new Map();
var changeListeners = /* @__PURE__ */ new Set();
var onPlayersChange = (fn) => (changeListeners.add(fn), () => changeListeners.delete(fn));
var CACHE_MS = 20 * 6e4;
var champ2 = (id) => data.championById.get(id) || null;
var champName2 = (id) => champ2(id) ? champ2(id).name : "";
var champIcon2 = (id) => champ2(id) ? champ2(id).icon : `/lol-game-data/assets/v1/champion-icons/${id || -1}.png`;
async function analyse(players) {
  const shared = /* @__PURE__ */ new Map();
  for (const p of players) {
    if (lb.players !== players) return;
    p.loading = true;
    render3();
    const hit = cache2.get(p.puuid);
    const fresh = hit && Date.now() - hit.at < CACHE_MS;
    const [ranked, list] = fresh ? [hit.ranked, hit.list] : await Promise.all([
      get(`/lol-ranked/v1/ranked-stats/${p.puuid}`, null),
      get(`/lol-match-history/v1/products/lol/${p.puuid}/matches?begIndex=0&endIndex=19`, null)
    ]);
    if (!fresh && (ranked || list)) cache2.set(p.puuid, { ranked, list, at: Date.now() });
    p.rank = rankOf(ranked);
    p.stats = playerStats(list, p.champ);
    p.games = p.stats.ids;
    for (const g of list && list.games && list.games.games || []) {
      const me2 = g.participants && g.participants[0];
      if (me2) shared.set(`${g.gameId}:${p.puuid}`, me2.teamId);
    }
    p.loading = false;
    p.done = true;
    render3();
    if (!fresh) await sleep2(PACE());
  }
  lb.groups = [...premades(players.filter((p) => p.team === "one"), shared), ...premades(players.filter((p) => p.team === "two"), shared)];
  render3();
}
function fromGameflow(session) {
  const gd = session && session.gameData || {};
  const toPlayer = (team2) => (p) => p && p.puuid ? { puuid: p.puuid, name: p.gameName || p.summonerName || "", tag: p.tagLine || "", champ: p.championId || 0, position: (p.selectedPosition || "").toLowerCase(), partyId: p.teamParticipantId || 0, team: team2 } : null;
  const one = (gd.teamOne || []).map(toPlayer("one")).filter(Boolean);
  const two = (gd.teamTwo || []).map(toPlayer("two")).filter(Boolean);
  const mineInTwo = two.some((p) => p.puuid === lb.me);
  return { key: `game:${gd.gameId || ""}`, queue: gd.queue && gd.queue.id || 0, players: mineInTwo ? [...two.map((p) => ({ ...p, team: "one" })), ...one.map((p) => ({ ...p, team: "two" }))] : [...one, ...two] };
}
function fromChampSelect(session, queue) {
  if (HIDDEN_NAME_QUEUES.has(queue)) return null;
  const players = (session.myTeam || []).filter((p) => p.puuid && p.nameVisibilityType !== "HIDDEN").map((p) => ({ puuid: p.puuid, name: p.gameName || "", tag: p.tagLine || "", champ: p.championId || p.championPickIntent || 0, position: (p.assignedPosition || "").toLowerCase(), partyId: 0, team: "one" }));
  return players.length ? { key: `cs:${session.gameId || ""}`, queue, players } : null;
}
async function start(next, context) {
  if (!next || !next.players.length) return;
  if (lb.key === next.key) return;
  lb.key = next.key;
  lb.queue = next.queue;
  lb.context = context;
  lb.players = next.players;
  lb.groups = [];
  changeListeners.forEach((fn) => fn());
  analyse(next.players).catch((e) => log("players: " + e));
}
var POS = { top: "Top", jungle: "Jungle", middle: "Mid", mid: "Mid", bottom: "Bot", bot: "Bot", utility: "Support", support: "Support" };
var tierWord = (tier) => t(tier.charAt(0) + tier.slice(1).toLowerCase());
function pips(results) {
  return h("span", { class: "lu-pips lu-pips-10" }, results.slice(0, 10).reverse().map((w) => h("i", { class: w ? "is-w" : "" })));
}
function groupOf(puuid) {
  const i = lb.groups.findIndex((g) => g.includes(puuid));
  return i < 0 ? null : { i, color: GROUP_COLORS[i % GROUP_COLORS.length] };
}
function playerRow(p) {
  const grp = groupOf(p.puuid);
  const s2 = p.stats;
  const rank = p.rank ? h("span", { class: `lu-pl-rank tier-${p.rank.tier.toLowerCase()}` }, `${tierWord(p.rank.tier)}${p.rank.division ? " " + p.rank.division : ""}`, h("small", null, `${p.rank.lp} LP${p.rank.queue === "flex" ? " \xB7 Flex" : ""}`)) : p.done ? h("span", { class: "lu-pl-rank is-none" }, t("Unranked")) : null;
  const role = s2 && s2.role ? s2.role : p.position;
  const row = h(
    "li",
    { class: "lu-pl-row" + (p.puuid === lb.me ? " is-me" : "") + (p.loading ? " is-loading" : "") + (grp ? " is-grouped" : "") },
    h("img", { class: "lu-pl-champ", src: champIcon2(p.champ), alt: "" }),
    h(
      "div",
      { class: "lu-pl-who" },
      h("b", null, p.name || t("Player"), p.tag ? h("small", null, `#${p.tag}`) : null),
      h("span", { class: "lu-pl-sub" }, [POS[role] || "", champName2(p.champ)].filter(Boolean).join(" \xB7 "), grp ? h("em", { class: "lu-pl-group" }, t("Premade {n}", { n: String.fromCharCode(65 + grp.i) })) : null)
    ),
    rank,
    s2 && s2.games ? h(
      "div",
      { class: "lu-pl-form" },
      pips(s2.results),
      h("span", { class: "lu-pl-wr" + (s2.wins / s2.games >= 0.55 ? " is-hot" : s2.wins / s2.games <= 0.42 ? " is-cold" : "") }, `${Math.round(s2.wins / s2.games * 100)}%`, h("small", null, `${s2.wins}/${s2.games}`))
    ) : h("div", { class: "lu-pl-form is-empty" }, p.done ? t("No recent games") : ""),
    s2 && s2.games ? h(
      "div",
      { class: "lu-pl-facts" },
      h("span", null, h("b", null, s2.kda.toFixed(1)), " KDA"),
      p.champ ? h("span", null, h("b", null, `${s2.champ.wins}/${s2.champ.games}`), ` ${champName2(p.champ)}`) : null,
      Math.abs(s2.streak) >= 3 ? h("span", { class: s2.streak > 0 ? "is-hot" : "is-cold" }, t(s2.streak > 0 ? "{n} wins in a row" : "{n} losses in a row", { n: Math.abs(s2.streak) })) : null
    ) : null
  );
  if (grp) row.style.setProperty("--lu-group", grp.color);
  return row;
}
function team(label, cls, list) {
  return h("section", { class: `lu-pl-team ${cls}` }, h("h3", null, label), h("ol", { class: "lu-pl-list" }, list.map(playerRow)));
}
function render3() {
  if (!lb.el) return;
  const mine = lb.players.filter((p) => p.team === "one");
  const theirs = lb.players.filter((p) => p.team === "two");
  const busy = lb.players.some((p) => !p.done);
  fill(
    lb.el.querySelector(".lu-pl-body"),
    team(t("Your team"), "is-ally", mine),
    theirs.length ? team(t("Enemy team"), "is-enemy", theirs) : h("p", { class: "lu-pl-note" }, t("Enemy names stay hidden until the game loads. Lumen shows them then."))
  );
  fill(
    lb.el.querySelector(".lu-pl-meta"),
    busy ? t("Reading players\u2026") : lb.groups.length ? t(lb.groups.length === 1 ? "1 premade group" : "{n} premade groups", { n: lb.groups.length }) : t("No premades found"),
    " \xB7 ",
    t("Last 20 games per player")
  );
}
function openPlayers() {
  if (!lb.players.length) return false;
  if (!lb.el) {
    lb.el = h(
      "div",
      { id: "lu-players", role: "dialog", "aria-modal": "true", "aria-label": t("Game analysis") },
      h(
        "div",
        { class: "lu-pl-panel" },
        h(
          "header",
          { class: "lu-pl-head" },
          svg(icons.mark),
          h("div", null, h("h2", null, t("Game analysis")), h("p", { class: "lu-pl-meta" })),
          h("button", { class: "lu-iconbtn", "aria-label": t("Close"), onclick: closePlayers }, svg(icons.close))
        ),
        h("div", { class: "lu-pl-body" })
      )
    );
    lb.el.addEventListener("click", (e) => e.target === lb.el && closePlayers());
    document.body.append(lb.el);
    window.addEventListener("keydown", onKey2, true);
    const close2 = lb.el.querySelector(".lu-pl-head .lu-iconbtn");
    if (close2) close2.focus();
  }
  render3();
  return true;
}
function onKey2(e) {
  if (e.key !== "Escape" || !lb.el) return;
  e.stopPropagation();
  closePlayers();
}
function closePlayers() {
  if (lb.el) lb.el.remove();
  lb.el = null;
  window.removeEventListener("keydown", onKey2, true);
}
var hasPlayers = () => lb.players.length > 0;
function initPlayers() {
  get("/lol-summoner/v1/current-summoner", null).then((s2) => lb.me = s2 && s2.puuid || "");
  observe("/lol-gameflow/v1/gameflow-phase", async (phase2) => {
    if (phase2 !== "InProgress" && phase2 !== "GameStart") return;
    if (getSettings().playerAnalysis === false) return;
    const next = fromGameflow(await get("/lol-gameflow/v1/session", null));
    if (next.players.length < 2) return;
    await start(next, "game");
    if (getSettings().playerAnalysisAuto !== false) openPlayers();
  });
  observe("/lol-champ-select/v1/session", async (session, event) => {
    if (!session || event && event.eventType === "Delete") return;
    if (getSettings().playerAnalysis === false) return;
    const flow = await get("/lol-gameflow/v1/session", null);
    const queue = flow && flow.gameData && flow.gameData.queue && flow.gameData.queue.id || 0;
    const next = fromChampSelect(session, queue);
    if (next && next.players.length > 1) start(next, "champselect");
  });
}
var _players = lb;

// src/launcher.js
var BAR = ".alpha-version-panel";
var ID = "lu-launcher";
var clicksBound = false;
function dealKeys() {
  const keys = [];
  for (const id of wishIds()) {
    const s2 = data.skinById.get(id);
    if (!s2 || s2.owned) continue;
    if (s2.sale) keys.push(`sale:${id}:${s2.sale.endDate || ""}`);
    if (s2.offer) keys.push(`offer:${id}:${s2.offer.endDate || ""}`);
  }
  return keys;
}
var findButton = () => document.getElementById(ID);
function createButton() {
  return h("button", { id: ID, type: "button", "aria-label": t("Open Lumen Vault (Ctrl+Shift+L)"), title: t("Lumen  \xB7  Ctrl+Shift+L") }, svg(icons.mark));
}
function placeButton2() {
  if (!getSettings().launcher) {
    const old = findButton();
    if (old) old.remove();
    return;
  }
  const button = findButton() || createButton();
  const bar = document.querySelector(BAR);
  if (bar) {
    const micIcon = bar.querySelector("lol-parties-comm-button");
    const mic = micIcon ? micIcon.closest(".social-button") : null;
    button.classList.add("is-docked");
    if (mic && mic.parentElement === bar) {
      if (mic.nextElementSibling !== button) mic.after(button);
    } else if (button.parentElement !== bar) {
      bar.append(button);
    }
  } else {
    button.classList.remove("is-docked");
    if (button.parentElement !== document.body) document.body.append(button);
  }
  button.hidden = !bar && Boolean(findRoot());
  button.classList.toggle("has-deal", data.ready && dealKeys().length > 0);
  if (!clicksBound) {
    clicksBound = true;
    rescueClicks(findButton, () => toggleVault());
  }
}
var queued = false;
function watchBar() {
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      const b = findButton();
      const bar = document.querySelector(BAR);
      if (!b || bar && b.parentElement !== bar || !bar && b.parentElement !== document.body) placeButton2();
    }, 250);
  });
  mo.observe(document.body, { childList: true, subtree: true });
}
var renderButton = placeButton2;
function alertDeals() {
  if (!data.ready || !getSettings().saleAlerts) return;
  const fresh = unseenSaleKeys(dealKeys());
  if (!fresh.length) return;
  markSalesSeen(fresh);
  const first = data.skinById.get(Number(fresh[0].split(":")[1]));
  const deal = first.offer && fresh[0].startsWith("offer") ? first.offer : first.sale;
  const more = fresh.length - 1;
  const inShop = first.offer && fresh[0].startsWith("offer");
  const left2 = timeLeft(deal.endDate);
  const msg = t(inShop ? "{skin} from your wishlist is {cost} RP in Your Shop." : "{skin} from your wishlist is {cost} RP this week.", { skin: first.name, cost: fmt(deal.cost) }) + (left2 ? ` (${left2})` : "") + (more > 0 ? " " + (more === 1 ? t("1 more wishlisted skin is discounted.") : t("{n} more wishlisted skins are discounted.", { n: more })) : "");
  if (window.Toast) window.Toast.success(msg);
  else console.log("[Lumen]", msg);
}
function initLauncher() {
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "L" || e.key === "l")) {
      e.preventDefault();
      toggleVault();
    }
  });
  if (window.CommandBar && typeof window.CommandBar.addAction === "function") {
    try {
      window.CommandBar.addAction({ name: t("Lumen: open Vault"), legend: "Ctrl+Shift+L", tags: ["lumen", "skins", "wishlist"], group: "Lumen", perform: () => openVault2() });
      window.CommandBar.addAction({ name: t("Lumen: wishlist"), tags: ["lumen", "wishlist"], group: "Lumen", perform: () => openVault2({ view: "wishlist" }) });
      window.CommandBar.addAction({ name: t("Lumen: game analysis"), tags: ["lumen", "players", "premade"], group: "Lumen", perform: () => openPlayers() || window.Toast && window.Toast.success(t("The game analysis appears in normal champ select and when a game starts.")) });
      window.CommandBar.addAction({ name: t("Lumen: deals"), tags: ["lumen", "sale"], group: "Lumen", perform: () => openVault2({ view: "sales" }) });
    } catch {
    }
  }
  renderButton();
  watchBar();
  onData(() => (renderButton(), alertDeals()));
  subscribe(renderButton);
}

// src/insights/postgame.js
var openVault3 = () => {
};
var setPostgameOpener = (fn) => openVault3 = fn;
var el = null;
var timer = 0;
var release = [];
function hide() {
  clearTimeout(timer);
  release.forEach((fn) => fn());
  release = [];
  if (el) el.remove();
  el = null;
}
function show(rec) {
  hide();
  const open = () => {
    film.gameId = rec.id;
    film.mode = "game";
    film.death = -1;
    openVault3({ view: "film" });
    hide();
  };
  if (getSettings().filmAuto) return open();
  const openBtn = h(
    "button",
    { class: "lu-postgame-open", type: "button" },
    svg(icons.mark),
    h("span", null, h("b", null, "Film Room"), h("small", null, rec.deaths.length ? t("Your {n} deaths and your lane, on the map", { n: rec.deaths.length }) : t("This game on the map")))
  );
  const closeBtn = h("button", { class: "lu-iconbtn", type: "button", "aria-label": t("Dismiss") }, svg(icons.close));
  el = h("div", { id: "lu-postgame", role: "status" }, openBtn, closeBtn);
  document.body.append(el);
  release = [
    rescueClicks(() => document.querySelector("#lu-postgame .lu-postgame-open"), open),
    rescueClicks(() => document.querySelector("#lu-postgame .lu-iconbtn"), hide)
  ];
  timer = setTimeout(hide, 9e4);
}
async function onEndOfGame() {
  const eog = await get("/lol-end-of-game/v1/eog-stats-block", null);
  const gameId = eog && eog.gameId;
  const before = new Set(history.records.map((r) => r.id));
  for (let i = 0; i < 6; i++) {
    await syncHistory({ reason: "postgame" });
    const rec = gameId ? recordById(gameId) : history.records.find((r) => !before.has(r.id));
    if (rec) return show(rec);
    await new Promise((r) => setTimeout(r, 8e3));
  }
}
function initPostgame() {
  observe("/lol-gameflow/v1/gameflow-phase", (phase2) => {
    if (phase2 === "EndOfGame") onEndOfGame();
    else if (phase2 === "ChampSelect" || phase2 === "InProgress") hide();
  });
}
var _postgame = { onEndOfGame, show };

// src/insights/cscards.js
var cs = { session: null, mu: null, pick: null, muOpen: true, muOpenPick: false, facts: /* @__PURE__ */ new Map(), factsFor: "", runesSet: "" };
var champ3 = (id) => data.championById.get(id) || null;
var name = (id) => champ3(id) ? champ3(id).name : "this champion";
var icon = (id) => champ3(id) ? champ3(id).icon : `/lol-game-data/assets/v1/champion-icons/${id}.png`;
function me(session) {
  return (session.myTeam || []).find((p) => p.cellId === session.localPlayerCellId) || null;
}
function myPickAction(session) {
  for (const turn of session.actions || []) {
    for (const a of turn || []) {
      if (a.actorCellId === session.localPlayerCellId && a.type === "pick" && a.isInProgress && !a.completed) return a;
    }
  }
  return null;
}
function bannedOrTaken(session) {
  const ids = [];
  for (const turn of session.actions || []) for (const a of turn || []) if (a.completed && a.championId) ids.push(a.championId);
  return ids;
}
var isShard = (id) => id >= 5e3 && id < 6e3;
var DEFAULT_SHARDS = [5008, 5008, 5011];
async function shardsFor(rec) {
  const own = rec.runes.shards || [];
  if (own.length === 3 && own.every(isShard)) return own;
  const cur = await get("/lol-perks/v1/currentpage", null);
  const ids = cur && Array.isArray(cur.selectedPerkIds) ? cur.selectedPerkIds.slice(6, 9) : [];
  return ids.length === 3 && ids.every(isShard) ? ids : DEFAULT_SHARDS;
}
async function applyRunes(rec, champName3) {
  const r = rec.runes;
  if (!r || !r.primary || !r.sub || !Array.isArray(r.perks) || r.perks.length !== 6 || r.perks.some((p) => !p)) {
    return { ok: false, reason: t("That game has no complete rune data.") };
  }
  const pages = await get("/lol-perks/v1/pages", null);
  if (!Array.isArray(pages)) return { ok: false, reason: t("The client did not return your rune pages. Try again in a moment.") };
  const shards = await shardsFor(rec);
  const body2 = { name: `Lumen: ${champName3}`, primaryStyleId: r.primary, subStyleId: r.sub, selectedPerkIds: [...r.perks, ...shards], current: true };
  const mine = pages.find((p) => p.isDeletable && typeof p.name === "string" && p.name.startsWith("Lumen:"));
  if (mine) {
    const ok2 = await send("PUT", `/lol-perks/v1/pages/${mine.id}`, { ...mine, ...body2 });
    if (ok2) await send("PUT", "/lol-perks/v1/currentpage", mine.id);
    return ok2 ? { ok: true } : { ok: false, reason: t("The client did not accept the rune page.") };
  }
  const inv = await get("/lol-perks/v1/inventory", null);
  const editable = pages.filter((p) => p.isDeletable).length;
  const owned = inv && typeof inv.ownedPageCount === "number" ? inv.ownedPageCount : null;
  if (owned === null || editable >= owned) {
    return { ok: false, reason: t("All rune pages are in use. Delete one, or rename one so it starts with \u201CLumen:\u201D, and Lumen will use it.") };
  }
  const ok = await send("POST", "/lol-perks/v1/pages", body2);
  return ok ? { ok: true } : { ok: false, reason: t("The client did not accept the rune page.") };
}
var perkArt = { perks: /* @__PURE__ */ new Map(), styles: /* @__PURE__ */ new Map(), loading: null };
function loadPerkArt() {
  if (perkArt.loading) return perkArt.loading;
  perkArt.loading = Promise.all([get("/lol-game-data/assets/v1/perks.json", []), get("/lol-game-data/assets/v1/perkstyles.json", null)]).then(([perks, styles]) => {
    for (const p of perks || []) perkArt.perks.set(p.id, { name: p.name, icon: p.iconPath });
    for (const st2 of styles && styles.styles || []) perkArt.styles.set(st2.id, { name: st2.name, icon: st2.iconPath });
    if (cs.session) render4();
  });
  return perkArt.loading;
}
function pips2(w, g) {
  const n = Math.min(g, 10);
  const won = Math.round(w / Math.max(g, 1) * n);
  return h("span", { class: "lu-pips", "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => h("i", { class: i < won ? "is-w" : "" })));
}
function toast3(msg, isError) {
  const T = window.Toast;
  if (T) return isError ? T.error(msg) : T.success(msg);
  log(msg);
}
function renderMatchup(col, session) {
  const self = me(session);
  const champId = self ? self.championId || self.championPickIntent : 0;
  if (!champId || !history.records.length) {
    if (cs.mu) cs.mu.remove();
    cs.mu = null;
    return;
  }
  if (!cs.mu || !col.contains(cs.mu)) {
    cs.mu = h("aside", { class: "lu-card lu-mu", "aria-live": "polite" });
    const pickCard = col.querySelector(".lu-pick");
    if (pickCard) col.insertBefore(cs.mu, pickCard);
    else col.append(cs.mu);
  }
  const enemies = (session.theirTeam || []).map((p) => p.championId).filter(Boolean);
  const m = matchup(history.records, champId, enemies);
  const best = bestRuneGame(history.records, champId);
  const picking = Boolean(myPickAction(session));
  const open = picking ? cs.muOpenPick : cs.muOpen;
  const head = h(
    "button",
    {
      class: "lu-mu-head",
      "aria-expanded": open ? "true" : "false",
      onclick: () => {
        if (picking) cs.muOpenPick = !cs.muOpenPick;
        else cs.muOpen = !cs.muOpen;
        render4();
      }
    },
    h("span", { class: "lu-card-name" }, t("Your {champ}", { champ: name(champId) })),
    h("span", { class: "lu-mu-record" }, m.mine.games ? t(m.mine.wins === 1 ? "{w} win in {g}" : "{w} wins in {g}", { w: m.mine.wins, g: m.mine.games }) : t("No recent games"))
  );
  if (!open) return fill(cs.mu, head);
  const lines = m.vs.slice(0, best ? 2 : 3).map((v) => {
    const notes = [v.scope === "any" ? t("on any champion") : "", v.killedBy >= 3 ? t("killed you {n}x", { n: v.killedBy }) + (v.earlyShare >= 0.6 ? ", " + t("early") : "") : ""].filter(Boolean);
    const full = t(v.scope === "any" ? "Against {enemy} on any champion" : "Against {enemy}", { enemy: name(v.champ) }) + ": " + t(v.wins === 1 ? "{w} win in {g} games." : "{w} wins in {g} games.", { w: v.wins, g: v.games }) + (v.killedBy >= 3 ? " " + t(v.earlyShare >= 0.6 ? "Killed you {n} times, mostly before 10 minutes." : "Killed you {n} times.", { n: v.killedBy }) : "");
    return h(
      "li",
      { class: "lu-mu-line" + (v.games < 5 || v.scope === "any" ? " is-thin" : ""), title: full + (notes.length ? ` (${notes.join(", ")})` : "") },
      h("img", { src: icon(v.champ), alt: "" }),
      h("b", { class: "lu-mu-name" }, name(v.champ)),
      pips2(v.wins, v.games),
      h("span", { class: "lu-mu-score" }, `${v.wins}/${v.games}`),
      v.killedBy >= 3 ? h("i", { class: "lu-mu-threat", title: notes.join(", ") }) : null
    );
  });
  fill(
    cs.mu,
    head,
    lines.length ? h("ul", { class: "lu-mu-lines" }, lines) : enemies.length ? h("p", { class: "lu-card-note" }, t("Not enough games against these enemies yet.")) : h("p", { class: "lu-card-note" }, t("Enemy picks show up here once they lock in.")),
    best ? runesRow(best, champId) : null
  );
}
function runesRow(best, champId) {
  loadPerkArt();
  const key = perkArt.perks.get(best.runes.perks[0]);
  const sub = perkArt.styles.get(best.runes.sub);
  const [k, d, a] = best.kda || [0, 0, 0];
  const done = cs.runesSet === `${champId}:${best.id}`;
  return h(
    "button",
    {
      class: "lu-runes" + (done ? " is-done" : ""),
      title: t("Copy the runes from your best {champ} game into a Lumen page", { champ: name(champId) }) + (key ? ` (${key.name}${sub ? " + " + sub.name : ""})` : ""),
      onclick: async (e) => {
        const btn = e.currentTarget;
        btn.disabled = true;
        const res = await applyRunes(best, name(champId));
        btn.disabled = false;
        if (res.ok) cs.runesSet = `${champId}:${best.id}`;
        toast3(res.ok ? t("Runes from your best {champ} game are set.", { champ: name(champId) }) : res.reason, !res.ok);
        render4();
      }
    },
    h("span", { class: "lu-runes-art" }, key ? h("img", { class: "lu-runes-key", src: key.icon, alt: "" }) : null, sub ? h("img", { class: "lu-runes-sub", src: sub.icon, alt: "" }) : null),
    h("span", { class: "lu-runes-text" }, h("b", null, done ? t("Runes set") : t("Use best-game runes")), h("small", null, `${key ? key.name + " \xB7 " : ""}${k}/${d}/${a}`))
  );
}
async function renderPick(col, session) {
  const action = myPickAction(session);
  if (!action || !history.records.length) {
    if (cs.pick) cs.pick.remove();
    cs.pick = null;
    return;
  }
  const self = me(session);
  const allies = (session.myTeam || []).filter((p) => p !== self).map((p) => p.championId || p.championPickIntent).filter(Boolean);
  const enemies = (session.theirTeam || []).map((p) => p.championId).filter(Boolean);
  const pool = [...new Set(history.records.map((r) => r.champ))];
  const key = [...allies, ...enemies, ...pool].join(",");
  if (cs.factsFor !== key) {
    cs.factsFor = key;
    cs.facts = await champFacts([...allies, ...enemies, ...pool]);
  }
  const picks = smartPick(history.records, { allies, enemies, role: roleFromPosition(self && self.assignedPosition), taken: bannedOrTaken(session) }, cs.facts);
  if (!picks.length) {
    if (cs.pick) cs.pick.remove();
    cs.pick = null;
    return;
  }
  if (!cs.pick || !col.contains(cs.pick)) {
    cs.pick = h("aside", { class: "lu-card lu-pick", "aria-label": t("Picks for this draft") });
    col.append(cs.pick);
  }
  const hovered = self ? self.championId || self.championPickIntent : 0;
  fill(
    cs.pick,
    h("div", { class: "lu-card-name" }, t("Picks for this draft")),
    h(
      "ul",
      { class: "lu-pick-list" },
      picks.map(
        (p) => h(
          "li",
          null,
          h(
            "button",
            {
              class: "lu-pick-row" + (hovered === p.champ ? " is-on" : ""),
              "aria-pressed": hovered === p.champ ? "true" : "false",
              title: [t("Hover {champ} (does not lock in)", { champ: name(p.champ) }), ...p.reasons.map(fillChampNames)].join("\n"),
              onclick: () => send("PATCH", `/lol-champ-select/v1/session/actions/${action.id}`, { championId: p.champ })
            },
            h("img", { src: icon(p.champ), alt: "" }),
            h(
              "span",
              { class: "lu-pick-text" },
              h("b", null, name(p.champ)),
              pips2(p.w, p.g),
              h("span", { class: "lu-mu-score" }, `${p.w}/${p.g}`),
              p.reasons.length > 1 ? h("small", null, p.reasons.slice(1, 3).map(fillChampNames).join(" ")) : null
            )
          )
        )
      )
    ),
    h("p", { class: "lu-card-note lu-pick-note" }, t("Click to hover. Locking in stays your call."))
  );
}
function render4() {
  const session = cs.session;
  if (!session || !getSettings().csCards) {
    if (cs.mu) cs.mu.remove();
    if (cs.pick) cs.pick.remove();
    cs.mu = cs.pick = null;
    return;
  }
  const col = csColumn();
  if (!col) return;
  const picking = Boolean(myPickAction(session));
  const shell = col.closest(".lu-cs-col");
  shell.classList.toggle("is-pick", picking);
  const label = shell.querySelector(".lu-cs-bar span");
  if (label) label.textContent = picking ? t("Lumen picks") : "Lumen";
  const bar = shell.querySelector(".lu-cs-bar");
  let teamBtn = bar && bar.querySelector(".lu-cs-team");
  if (bar && hasPlayers() && !teamBtn) {
    teamBtn = h("button", { class: "lu-cs-team", type: "button", title: t("Game analysis"), onclick: (e) => (e.stopPropagation(), openPlayers()) }, t("Team"));
    bar.insertBefore(teamBtn, bar.querySelector(".lu-cs-fold"));
  } else if (teamBtn && !hasPlayers()) teamBtn.remove();
  renderMatchup(col, session);
  renderPick(col, session);
}
function initCsCards() {
  observe("/lol-champ-select/v1/session", (session, event) => {
    if (!session || event && event.eventType === "Delete") {
      cs.session = null;
      render4();
      removeColumn();
      return;
    }
    cs.session = session;
    render4();
  });
  get("/lol-champ-select/v1/session", null).then((s2) => s2 && (cs.session = s2, render4()));
  onHistory(() => cs.session && render4());
  onData(() => cs.session && render4());
  subscribe(() => cs.session && render4());
  onPlayersChange(() => cs.session && render4());
}

// src/insights/tiltguard.js
var SESSION_GAP_MS2 = 45 * 6e4;
var tg = { overrideUntil: 0, el: null, tick: 0 };
var words = ["zero", "one", "two", "three", "four", "five"];
var say = (n) => word(words[n] || String(n));
function tiltState(now = Date.now()) {
  const s2 = getSettings();
  const n = s2.tiltLosses || 2;
  const recs = [...history.records].sort((a, b) => b.at - a.at);
  const lastEnd = recs[0] ? recs[0].at + recs[0].dur * 1e3 : 0;
  if (!recs.length || now - lastEnd > SESSION_GAP_MS2) return { cooldownUntil: 0, losses: 0 };
  let losses = 0;
  for (let i = 0; i < recs.length; i++) {
    if (recs[i].win) break;
    if (i > 0 && recs[i - 1].at - (recs[i].at + recs[i].dur * 1e3) > SESSION_GAP_MS2) break;
    losses++;
  }
  if (losses < n) return { cooldownUntil: 0, losses };
  return { cooldownUntil: lastEnd + (s2.tiltMinutes || 5) * 6e4, losses };
}
var left = (ms2) => {
  const t2 = Math.max(0, Math.ceil(ms2 / 1e3));
  return `${Math.floor(t2 / 60)}:${String(t2 % 60).padStart(2, "0")}`;
};
function close() {
  clearInterval(tg.tick);
  if (tg.el) tg.el.remove();
  tg.el = null;
}
function notice(state2) {
  close();
  const n = getSettings().tiltLosses || 2;
  const stats = streakStats(history.records, n);
  const timer2 = h("span", { class: "lu-tilt-timer" }, left(state2.cooldownUntil - Date.now()));
  const queueAnyway = async () => {
    tg.overrideUntil = state2.cooldownUntil;
    close();
    await send("POST", "/lol-lobby/v2/lobby/matchmaking/search");
  };
  tg.el = h(
    "div",
    { id: "lu-tilt", role: "alertdialog", "aria-modal": "true", "aria-labelledby": "lu-tilt-title" },
    h(
      "div",
      { class: "lu-tilt-panel" },
      h("div", { class: "lu-tilt-mark" }, svg(icons.mark)),
      h("h2", { id: "lu-tilt-title", class: "lu-tilt-title" }, t("{n} losses in a row", { n: say(state2.losses) }).replace(/^./, (c) => c.toUpperCase())),
      h("p", { class: "lu-tilt-text" }, t("Lumen paused this queue. Your break ends in "), timer2, "."),
      stats.situations >= MIN_STREAK ? h("p", { class: "lu-tilt-stat" }, t("After {n} losses in a row, your next game was a win {w} of {s} times.", { n: say(n), w: stats.nextWins, s: stats.situations })) : h("p", { class: "lu-tilt-stat" }, t("Get up, drink something, look at something far away. The next game will still be there.")),
      h(
        "div",
        { class: "lu-actions" },
        h("button", { class: "lu-btn", onclick: close }, t("Take the break")),
        h("button", { class: "lu-btn lu-btn-quiet", onclick: queueAnyway }, t("Queue anyway"))
      ),
      h("p", { class: "lu-tilt-foot" }, t("You set this up in Lumen\u2019s settings. Turn it off there any time."))
    )
  );
  document.body.append(tg.el);
  tg.el.querySelector(".lu-btn").focus();
  tg.el.addEventListener("keydown", (e) => e.key === "Escape" && close());
  tg.tick = setInterval(() => {
    const ms2 = state2.cooldownUntil - Date.now();
    timer2.textContent = left(ms2);
    if (ms2 <= 0) close();
  }, 1e3);
}
async function onSearch(state2) {
  if (!state2 || state2.searchState !== "Searching") return;
  if (!getSettings().tiltGuard) return;
  const t2 = tiltState();
  if (!t2.cooldownUntil || Date.now() >= t2.cooldownUntil || tg.overrideUntil >= t2.cooldownUntil) return;
  const lobby = await get("/lol-lobby/v2/lobby", null);
  const members = lobby && Array.isArray(lobby.members) ? lobby.members.length : 1;
  if (members > 1) {
    const msg = t("{n} losses in a row. You are in a party, so Lumen leaves the queue alone. Your break would end in {left}.", { n: say(t2.losses), left: left(t2.cooldownUntil - Date.now()) }).replace(/^./, (c) => c.toUpperCase());
    if (window.Toast) window.Toast.success(msg);
    else log(msg);
    tg.overrideUntil = t2.cooldownUntil;
    return;
  }
  await send("DELETE", "/lol-lobby/v2/lobby/matchmaking/search");
  notice(t2);
}
function initTiltGuard() {
  observe("/lol-lobby/v2/lobby/matchmaking/search-state", onSearch);
  onHistory(() => {
    const t2 = tiltState();
    if (!t2.cooldownUntil) tg.overrideUntil = 0;
  });
}
var _tilt = { onSearch, tiltState };

// src/index.js
function injectStyles() {
  if (document.getElementById("lumen-styles")) return;
  const tag = document.createElement("style");
  tag.id = "lumen-styles";
  tag.textContent = styles_default;
  document.head.append(tag);
}
function init(context) {
  if (context && context.socket) bindSocket(context.socket);
}
async function load_() {
  injectStyles();
  await Promise.race([detectLang(get), new Promise((r) => setTimeout(r, 1500))]);
  setVaultOpener(openVault2);
  initVault();
  initStage();
  initLauncher();
  watch();
  initHistory();
  setPostgameOpener(openVault2);
  initPostgame();
  initCsCards();
  initTiltGuard();
  initModeSelect();
  initPlayers();
  setTimeout(load, 2500);
  window.Lumen = { open: openVault2, reload: load, history, syncHistory, _postgame, _tilt, _modeSelect, players: openPlayers, _players };
  log("ready");
}
export {
  init,
  load_ as load
};

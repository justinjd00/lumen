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

.lu-card {
  position: absolute;
  top: 88px;
  right: 24px;
  z-index: 5;
  width: 272px;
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
  z-index: 8999;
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
  z-index: 9000;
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
  width: 330px;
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
  #lu-vault, .lu-card, .lu-detail, .lu-settings { animation: none; }
  .lu-motion .lu-stage-layer.is-front img, .lu-motion .lu-stage-layer.is-front video { animation: none; }
  .lu-stage-drift { transition: none; transform: none; }
}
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
function bindSocket(s) {
  socket = s;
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
  for (const s of Array.isArray(acc.sales) ? acc.sales : []) {
    if (!s || !s.item || s.item.inventoryType !== "CHAMPION_SKIN" || !s.sale) continue;
    const p = rpPrice(s.sale.prices);
    if (p) saleById.set(s.item.itemId, { cost: p.cost, endDate: s.sale.endDate || null });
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
    const champ = champions.get(championId);
    if (!champ) continue;
    const item = catalogById.get(raw.id);
    const owned = raw.isBase ? true : acc.ownedFallback ? acc.ownedFallback.has(raw.id) : Boolean(item && item.owned);
    const lineId = raw.skinLines && raw.skinLines[0] ? raw.skinLines[0].id : null;
    const price = item ? rpPrice(item.prices) : null;
    const sale = saleById.get(raw.id) || null;
    const offer = offerById.get(raw.id) || null;
    const skin = {
      id: raw.id,
      championId,
      champion: champ.name,
      name: raw.name,
      isBase: Boolean(raw.isBase),
      rarity: RARITY[raw.rarity] || null,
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
    champ.skins.push(skin);
    skinById.set(skin.id, skin);
  }
  const list = [...champions.values()].filter((c) => c.skins.some((s) => s.isBase));
  for (const c of list) {
    c.skins.sort((a, b) => a.id - b.id);
    const missing2 = c.skins.filter((s) => !s.owned && !s.isBase);
    c.ownedCount = c.skins.filter((s) => s.owned && !s.isBase).length;
    c.totalCount = c.skins.filter((s) => !s.isBase).length;
    c.completeCost = missing2.reduce((sum, s) => sum + (s.price && s.price.currency === "RP" ? s.price.cost : 0), 0);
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
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === void 0 || v === null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === "html") el.innerHTML = v;
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    }
  }
  append(el, children);
  return el;
}
function append(el, children) {
  for (const c of children) {
    if (c === null || c === void 0 || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}
function fill(el, ...children) {
  el.replaceChildren();
  append(el, children);
  return el;
}
function svg(markup) {
  const t = document.createElement("template");
  t.innerHTML = markup.trim();
  return t.content.firstChild;
}
var fmt = (n) => typeof n === "number" ? n.toLocaleString("en-US") : "";
function timeLeft(iso) {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (!(ms > 0)) return "";
  const hours = Math.floor(ms / 36e5);
  if (hours < 1) return "ends within the hour";
  if (hours < 48) return `${hours} h left`;
  return `${Math.round(hours / 24)} days left`;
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
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h2;
  if (max === r) h2 = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h2 = (b - r) / d + 2;
  else h2 = (r - g) / d + 4;
  return [h2 * 60, s, l];
}
function hsl(h2, s, l) {
  return `hsl(${Math.round(h2)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
}
function hslToRgb(h2, s, l) {
  const k = (n) => (n + h2 / 30) % 12;
  const a = s * Math.min(l, 1 - l);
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
        const [h3, s2, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
        if (l < 0.12 || l > 0.92 || s2 < 0.18) continue;
        const w = s2 * s2 * (1 - Math.abs(l - 0.5) * 1.4);
        const b = buckets[Math.floor(h3 / 15) % 24];
        b.w += w;
        b.h += h3 * w;
        b.s += s2 * w;
        b.l += l * w;
      }
      const best = buckets.reduce((a, b) => b.w > a.w ? b : a);
      if (best.w < 0.5) return FALLBACK;
      const h2 = best.h / best.w;
      const s = Math.min(0.85, Math.max(0.45, best.s / best.w));
      const accent = hsl(h2, s, 0.68);
      const deep = hsl(h2, Math.min(0.6, s), 0.1);
      const glow = `hsl(${Math.round(h2)} ${Math.round(s * 100)}% 60% / 0.35)`;
      return { accent, deep, glow, rgb: hslToRgb(h2, s, 0.68) };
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

// src/stage.js
var ROOT_SELECTORS = [".champion-select", "#champion-select", ".champ-select-root"];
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
function findRoot() {
  for (const s of ROOT_SELECTORS) {
    const el = document.querySelector(s);
    if (el) return el;
  }
  return null;
}
function currentSkin() {
  const skins = skinsForChampion(st.championId);
  if (!skins.length) return null;
  if (st.carouselName) {
    const n = st.carouselName.trim().toLowerCase();
    const byName = skins.find((s) => s.name.toLowerCase() === n);
    if (byName) return byName;
  }
  return skins.find((s) => s.id === st.sessionSkinId) || skins.find((s) => s.isBase) || skins[0];
}
function mount() {
  const root = findRoot();
  if (!root) return false;
  if (st.el && st.root === root && root.contains(st.el)) return true;
  unmount();
  st.root = root;
  if (getComputedStyle(root).position === "static") root.style.position = "relative";
  root.style.isolation = "isolate";
  st.layers = [0, 1].map(() => h("div", { class: "lu-stage-layer" }));
  st.card = h("aside", { class: "lu-card", "aria-live": "polite" });
  st.el = h(
    "div",
    { id: "lu-stage", class: getSettings().motion ? "lu-motion" : "" },
    h("div", { class: "lu-stage-drift" }, st.layers),
    h("div", { class: "lu-stage-wash" }),
    h("div", { class: "lu-stage-vignette" })
  );
  root.prepend(st.el);
  root.append(st.card);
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
  for (const el of [st.el, st.card]) {
    if (!el) continue;
    el.style.setProperty("--lu-accent", pal.accent);
    el.style.setProperty("--lu-deep", pal.deep);
    el.style.setProperty("--lu-glow", pal.glow);
  }
}
function priceLine(skin) {
  if (skin.isBase) return h("span", { class: "lu-state is-owned" }, svg(icons.check), "Default");
  if (skin.owned) return h("span", { class: "lu-state is-owned" }, svg(icons.check), "Owned");
  const parts = [];
  if (skin.offer) {
    parts.push(h("span", { class: "lu-state is-deal" }, svg(icons.tag), `${fmt(skin.offer.cost)} RP in Your Shop`));
  } else if (skin.sale) {
    parts.push(
      h("span", { class: "lu-state is-deal" }, svg(icons.tag), `${fmt(skin.sale.cost)} RP`),
      h("s", { class: "lu-was" }, fmt(skin.sale.original))
    );
  } else if (skin.price) {
    parts.push(h("span", { class: "lu-state" }, `${fmt(skin.price.cost)} ${skin.price.currency}`));
  } else {
    parts.push(h("span", { class: "lu-state is-muted" }, skin.legacy ? "Legacy, not in store" : "Not in store"));
  }
  if (skin.shard) parts.push(h("span", { class: "lu-state is-shard" }, svg(icons.shard), "Shard in loot"));
  return parts;
}
function renderCard(skin) {
  if (!st.card) return;
  const wished = isWished(skin.id);
  const meta = [skin.line, skin.rarity].filter(Boolean).join("  \xB7  ");
  const deadline = skin.offer ? timeLeft(skin.offer.endDate) : skin.sale ? timeLeft(skin.sale.endDate) : "";
  fill(
    st.card,
    h("div", { class: "lu-card-name" }, skin.isBase ? skin.champion : skin.name),
    meta ? h("div", { class: "lu-card-meta" }, meta) : null,
    h("div", { class: "lu-card-price" }, priceLine(skin)),
    deadline ? h("div", { class: "lu-card-note" }, deadline) : null,
    h(
      "div",
      { class: "lu-card-actions" },
      !skin.owned && !skin.isBase ? h(
        "button",
        {
          class: "lu-btn lu-btn-quiet" + (wished ? " is-on" : ""),
          "aria-pressed": wished ? "true" : "false",
          title: wished ? "Remove from wishlist" : "Add to wishlist",
          onclick: () => {
            toggleWish(skin.id);
          }
        },
        svg(wished ? icons.heartFill : icons.heart),
        wished ? "Wishlisted" : "Wishlist"
      ) : null,
      h(
        "button",
        { class: "lu-btn lu-btn-quiet", title: "Open this champion in the Lumen Vault", onclick: () => openVault({ championId: skin.championId, skinId: skin.id }) },
        svg(icons.mark),
        "Vault"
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
  for (const s of NAME_SELECTORS) {
    const el = document.querySelector(s);
    if (el && el.textContent.trim()) return el.textContent.trim();
  }
  return "";
}
function watchDom() {
  if (st.domObserver) return;
  let queued = false;
  st.domObserver = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const name = readCarouselName();
      const rootGone = st.el && !document.contains(st.el);
      if (name !== st.carouselName || rootGone || !st.el && findRoot()) {
        st.carouselName = name;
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
  const me = (session.myTeam || []).find((p) => p.cellId === session.localPlayerCellId);
  if (!me) return;
  if (!st.inSession && !data.ready) load();
  st.inSession = true;
  const champ = me.championId || me.championPickIntent || 0;
  if (champ !== st.championId) st.carouselName = "";
  st.championId = champ;
  st.sessionSkinId = me.selectedSkinId || 0;
  watchDom();
  render();
}
function initStage() {
  observe("/lol-champ-select/v1/session", onSession);
  get("/lol-champ-select/v1/session", null).then((s) => s && onSession(s));
  onData(render);
  subscribe(render);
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
  hideOwned: false,
  settingsOpen: false,
  el: null,
  lastFocus: null
};
function euro(rp) {
  const rate = getSettings().euroPer1000Rp;
  if (!rate || !rp) return "";
  return `about \u20AC${(rp / 1e3 * rate).toFixed(2)}`;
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
    return have >= need ? `You have a shard. Upgrade for ${fmt(need)} orange essence, you have enough.` : `You have a shard. Upgrade needs ${fmt(need)} orange essence, you have ${fmt(have)}.`;
  }
  return "You have a shard of this skin in your loot.";
}
function stateLine(skin) {
  if (skin.isBase) return h("span", { class: "lu-state is-muted" }, "Default");
  if (skin.owned) return h("span", { class: "lu-state is-owned" }, svg(icons.check), "Owned");
  const deal = dealOf(skin);
  if (deal) {
    return [
      h("span", { class: "lu-state is-deal" }, `${fmt(deal.cost)} RP`),
      h("s", { class: "lu-was" }, fmt(deal.original))
    ];
  }
  if (skin.price) return h("span", { class: "lu-state" }, `${fmt(skin.price.cost)} ${skin.price.currency}`);
  return h("span", { class: "lu-state is-muted" }, skin.legacy ? "Legacy" : "Not in store");
}
function heartButton(skin, extraClass = "") {
  if (skin.owned || skin.isBase) return null;
  const on = isWished(skin.id);
  return h(
    "button",
    {
      class: `lu-heart ${extraClass}${on ? " is-on" : ""}`,
      "aria-pressed": on ? "true" : "false",
      "aria-label": on ? `Remove ${skin.name} from wishlist` : `Add ${skin.name} to wishlist`,
      title: on ? "Remove from wishlist" : "Add to wishlist",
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
      "aria-label": `${skin.name}, ${skin.owned ? "owned" : "not owned"}`,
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
      deal ? h("span", { class: "lu-flag" }, deal.kind === "Your Shop" ? "Your Shop" : pct(deal)) : null,
      skin.shard ? h("span", { class: "lu-shard-pip", title: "Shard in your loot" }, svg(icons.shard)) : null,
      heartButton(skin, "on-art")
    ),
    h("div", { class: "lu-skin-name" }, skin.isBase ? `${skin.champion}, default` : skin.name),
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
    typeof w.orange === "number" ? `${fmt(w.orange)} orange essence` : null
  ].filter(Boolean);
  return h(
    "header",
    { class: "lu-top" },
    h("div", { class: "lu-brand" }, svg(icons.mark), h("span", null, "Lumen")),
    h("nav", { class: "lu-tabs", role: "tablist" }, tab("collection", "Collection"), tab("wishlist", "Wishlist", wishCount), tab("sales", "Deals", saleCount)),
    h("div", { class: "lu-wallet" }, wallet.join("   ")),
    h(
      "button",
      { class: "lu-iconbtn" + (ui.settingsOpen ? " is-on" : ""), "aria-label": "Settings", "aria-expanded": ui.settingsOpen ? "true" : "false", onclick: () => (ui.settingsOpen = !ui.settingsOpen, render2()) },
      svg(icons.gear)
    ),
    h("button", { class: "lu-iconbtn", "aria-label": "Close Lumen", onclick: closeVault }, svg(icons.close))
  );
}
function countOffers() {
  let n = 0;
  for (const s of data.skinById.values()) if (s.offer && !s.sale) n++;
  return n;
}
function rail() {
  const q = ui.query.trim().toLowerCase();
  const champs = data.champions.filter((c) => !q || c.name.toLowerCase().includes(q));
  const wished = new Set(wishIds().map((id) => Math.floor(id / 1e3)));
  const input = h("input", {
    class: "lu-search",
    type: "search",
    placeholder: "Find a champion",
    value: ui.query,
    "aria-label": "Find a champion",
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
      { class: "lu-rail-list", role: "listbox", "aria-label": "Champions" },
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
          wished.has(c.id) ? h("span", { class: "lu-champ-wish", title: "Has wishlisted skins" }, svg(icons.heartFill)) : null,
          h("span", { class: "lu-champ-count" }, `${c.ownedCount}/${c.totalCount}`)
        )
      ) : h("p", { class: "lu-empty-small" }, `No champion matches \u201C${ui.query}\u201D.`)
    )
  );
}
function collectionMain() {
  const c = data.championById.get(ui.championId);
  if (!c) return h("div", { class: "lu-main" }, h("p", { class: "lu-empty" }, "Pick a champion on the left."));
  const missing2 = c.totalCount - c.ownedCount;
  const deals = c.skins.filter((s) => dealOf(s)).length;
  const sentence = [
    `${c.ownedCount} of ${c.totalCount} skins owned.`,
    missing2 && c.completeCost ? `${fmt(c.completeCost)} RP to complete${euro(c.completeCost) ? ` (${euro(c.completeCost)})` : ""}.` : missing2 ? "" : "Complete collection.",
    deals ? `${deals} on sale right now.` : ""
  ].filter(Boolean).join(" ");
  const skins = c.skins.filter((s) => !ui.hideOwned || !s.owned);
  return h(
    "div",
    { class: "lu-main" },
    h(
      "div",
      { class: "lu-head" },
      h("div", null, h("h2", { class: "lu-title" }, c.name), h("p", { class: "lu-sub" }, sentence)),
      h(
        "label",
        { class: "lu-toggle" },
        h("input", { type: "checkbox", checked: ui.hideOwned, onchange: (e) => (ui.hideOwned = e.target.checked, render2()) }),
        h("span", { class: "lu-toggle-box" }),
        "Hide owned"
      )
    ),
    skins.length ? h("div", { class: "lu-grid" }, skins.map(skinCard)) : h("p", { class: "lu-empty" }, `You own every ${c.name} skin. Turn off \u201CHide owned\u201D to see them.`)
  );
}
function detail() {
  const skin = data.skinById.get(ui.skinId);
  if (!skin) return null;
  const s = getSettings();
  const deal = dealOf(skin);
  const media = s.video && skin.video ? h("video", { class: "lu-hero-media", src: skin.video, poster: skin.splash, muted: true, loop: true, autoplay: true, playsinline: true }) : h("img", { class: "lu-hero-media", src: skin.splash, alt: "" });
  if (media.tagName === "VIDEO") media.muted = true;
  const paths = [];
  if (skin.owned && !skin.isBase) paths.push(h("p", { class: "lu-path is-owned" }, svg(icons.check), "In your collection."));
  if (deal) {
    paths.push(
      h(
        "p",
        { class: "lu-path is-deal" },
        svg(icons.tag),
        `${deal.kind === "Your Shop" ? "Your Shop offer" : "On sale"}: ${fmt(deal.cost)} RP instead of ${fmt(deal.original)}.`,
        deal.endDate && timeLeft(deal.endDate) ? h("span", { class: "lu-path-note" }, ` ${timeLeft(deal.endDate)}.`) : null
      )
    );
  } else if (!skin.owned && skin.price) {
    paths.push(h("p", { class: "lu-path" }, `${fmt(skin.price.cost)} ${skin.price.currency} in the store${euro(skin.price.cost) ? `, ${euro(skin.price.cost)}` : ""}.`));
  } else if (!skin.owned && !skin.isBase) {
    paths.push(h("p", { class: "lu-path is-muted" }, skin.legacy ? "Legacy skin, not in the store right now." : "Not in the store right now."));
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
      on ? "On your wishlist" : "Add to wishlist"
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
          toast(ok ? `${skin.name} is now your profile background.` : "The client did not accept the profile background. Try again from your profile.", !ok);
        }
      },
      svg(icons.image),
      "Use as profile background"
    ) : null,
    h("button", { class: "lu-btn lu-btn-quiet", onclick: closeDetail }, "Back to skins")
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
      h("p", { class: "lu-hero-meta" }, [skin.champion, skin.line, skin.rarity, skin.chromas ? `${skin.chromas} chromas` : null].filter(Boolean).join("  \xB7  ")),
      skin.description ? h("p", { class: "lu-hero-desc" }, skin.description) : null,
      h("div", { class: "lu-paths" }, paths),
      actions
    )
  );
}
function wishlistMain() {
  const items = wishIds().map((id) => data.skinById.get(id)).filter((s) => s && !s.owned);
  if (!items.length) {
    return h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, "Wishlist"),
      h("p", { class: "lu-empty" }, "Nothing here yet. Tap the heart on any skin, in the Vault or in champ select, and Lumen tells you when it gets cheaper.")
    );
  }
  items.sort((a, b) => Number(Boolean(dealOf(b))) - Number(Boolean(dealOf(a))) || Number(Boolean(b.shard)) - Number(Boolean(a.shard)) || a.champion.localeCompare(b.champion));
  const full = items.reduce((n, s) => n + (s.price && s.price.currency === "RP" ? s.price.cost : 0), 0);
  const now = items.reduce((n, s) => n + (s.bestCost || 0), 0);
  const deals = items.filter((s) => dealOf(s)).length;
  const sentence = [
    `${items.length} ${items.length === 1 ? "skin" : "skins"}, ${fmt(full)} RP at full price${euro(full) ? ` (${euro(full)})` : ""}.`,
    deals ? `${fmt(now)} RP if you buy at today\u2019s prices.` : "Nothing on sale this week."
  ].join(" ");
  return h(
    "div",
    { class: "lu-main lu-main-solo" },
    h("div", { class: "lu-head" }, h("div", null, h("h2", { class: "lu-title" }, "Wishlist"), h("p", { class: "lu-sub" }, sentence))),
    h(
      "ol",
      { class: "lu-rows" },
      items.map((s) => {
        const deal = dealOf(s);
        const why = deal ? `${deal.kind === "Your Shop" ? "In Your Shop" : "On sale"}${timeLeft(deal.endDate) ? `, ${timeLeft(deal.endDate)}` : ""}` : s.shard ? "Shard in your loot" : s.price ? "Full price" : "Not in the store right now";
        return h(
          "li",
          { class: "lu-row" + (deal ? " has-deal" : "") },
          h("button", { class: "lu-row-hit", "aria-label": `Open ${s.name}`, onclick: () => (ui.championId = s.championId, setView("collection"), openDetail(s)) }),
          h("img", { class: "lu-row-art", src: s.tile, alt: "", loading: "lazy" }),
          h("div", { class: "lu-row-text" }, h("div", { class: "lu-row-name" }, s.name), h("div", { class: "lu-row-why" + (deal ? " is-deal" : s.shard ? " is-shard" : "") }, why)),
          h("div", { class: "lu-row-price" }, stateLine(s)),
          heartButton(s, "in-row")
        );
      })
    )
  );
}
function salesMain() {
  const all = [...data.skinById.values()].filter((s) => dealOf(s));
  if (!all.length) {
    return h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, "Deals"),
      h("p", { class: "lu-empty" }, "The client reports no skin sales for you right now. Weekly sales usually change on Mondays.")
    );
  }
  const wished = all.filter((s) => isWished(s.id));
  const mains = all.filter((s) => !isWished(s.id) && (data.championById.get(s.championId) || {}).mastery > 0);
  const rest = all.filter((s) => !wished.includes(s) && !mains.includes(s));
  const byMastery = (a, b) => (data.championById.get(b.championId).mastery || 0) - (data.championById.get(a.championId).mastery || 0);
  mains.sort(byMastery);
  const group = (title, list) => list.length ? h("section", { class: "lu-group" }, h("h3", { class: "lu-group-title" }, title), h("div", { class: "lu-grid" }, list.map(skinCard))) : null;
  const end = all.map((s) => dealOf(s).endDate).filter(Boolean).sort()[0];
  return h(
    "div",
    { class: "lu-main lu-main-solo" },
    h("div", { class: "lu-head" }, h("div", null, h("h2", { class: "lu-title" }, "Deals"), h("p", { class: "lu-sub" }, `${all.length} skins discounted for you.${end && timeLeft(end) ? ` The first ones end in ${timeLeft(end).replace(" left", "")}.` : ""}`))),
    group("From your wishlist", wished),
    group("For champions you play", mains),
    group("Everything else", rest)
  );
}
function settingsPanel() {
  if (!ui.settingsOpen) return null;
  const s = getSettings();
  const row = (key, label, note) => h(
    "label",
    { class: "lu-setting" },
    h("input", { type: "checkbox", checked: s[key], onchange: (e) => setSetting(key, e.target.checked) }),
    h("span", { class: "lu-toggle-box" }),
    h("span", { class: "lu-setting-text" }, h("span", null, label), note ? h("small", null, note) : null)
  );
  return h(
    "div",
    { class: "lu-settings", role: "dialog", "aria-label": "Lumen settings" },
    row("stage", "Reactive champ select", "Splash stage and skin card while you pick."),
    row("motion", "Motion", "Slow drift and parallax on the stage."),
    row("video", "Animated splashes", "Plays the client\u2019s video where a skin has one."),
    row("saleAlerts", "Deal alerts", "A notice when a wishlisted skin gets cheaper."),
    row("launcher", "Corner button", "Ctrl+Shift+L always opens Lumen."),
    h(
      "label",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, "Euro per 1,000 RP"), h("small", null, "Shows a price estimate. Leave at 0 to hide it.")),
      h("input", {
        class: "lu-number",
        type: "number",
        min: "0",
        step: "0.01",
        value: String(s.euroPer1000Rp || 0),
        onchange: (e) => setSetting("euroPer1000Rp", Math.max(0, parseFloat(e.target.value) || 0))
      })
    )
  );
}
function body() {
  if (!data.ready) {
    return h("div", { class: "lu-body lu-loading" }, h("div", { class: "lu-rail" }, h("div", { class: "lu-skeleton lu-skeleton-rail" })), h("div", { class: "lu-main" }, h("div", { class: "lu-skeleton lu-skeleton-title" }), h("div", { class: "lu-grid" }, Array.from({ length: 8 }, () => h("div", { class: "lu-skeleton lu-skeleton-card" })))));
  }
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
  const skin = data.skinById.get(ui.skinId) || (data.championById.get(ui.championId) || { skins: [] }).skins.find((s) => s.owned && !s.isBase) || (data.championById.get(ui.championId) || { skins: [] }).skins[0];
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
function toast(msg, isError) {
  const T = window.Toast;
  if (T) return isError ? T.error(msg) : T.success(msg);
  console.log("[Lumen]", msg);
}
function initVault() {
  onData(render2);
  subscribe(render2);
}

// src/launcher.js
var button = null;
function dealKeys() {
  const keys = [];
  for (const id of wishIds()) {
    const s = data.skinById.get(id);
    if (!s || s.owned) continue;
    if (s.sale) keys.push(`sale:${id}:${s.sale.endDate || ""}`);
    if (s.offer) keys.push(`offer:${id}:${s.offer.endDate || ""}`);
  }
  return keys;
}
function renderButton() {
  const want = getSettings().launcher;
  if (!want) {
    if (button) button.remove();
    button = null;
    return;
  }
  if (!button) {
    button = h(
      "button",
      { id: "lu-launcher", "aria-label": "Open Lumen Vault (Ctrl+Shift+L)", title: "Lumen Vault  \xB7  Ctrl+Shift+L", onclick: () => openVault2() },
      svg(icons.mark)
    );
    document.body.append(button);
  }
  button.classList.toggle("has-deal", data.ready && dealKeys().length > 0);
}
function alertDeals() {
  if (!data.ready || !getSettings().saleAlerts) return;
  const fresh = unseenSaleKeys(dealKeys());
  if (!fresh.length) return;
  markSalesSeen(fresh);
  const first = data.skinById.get(Number(fresh[0].split(":")[1]));
  const deal = first.offer && fresh[0].startsWith("offer") ? first.offer : first.sale;
  const more = fresh.length - 1;
  const msg = `${first.name} from your wishlist is ${fmt(deal.cost)} RP${first.offer && fresh[0].startsWith("offer") ? " in Your Shop" : " this week"}` + (timeLeft(deal.endDate) ? `, ${timeLeft(deal.endDate)}` : "") + "." + (more > 0 ? ` ${more} more wishlisted ${more === 1 ? "skin is" : "skins are"} discounted.` : "");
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
      window.CommandBar.addAction({ name: "Lumen: open Vault", legend: "Ctrl+Shift+L", tags: ["lumen", "skins", "wishlist"], group: "Lumen", perform: () => openVault2() });
      window.CommandBar.addAction({ name: "Lumen: wishlist", tags: ["lumen", "wishlist"], group: "Lumen", perform: () => openVault2({ view: "wishlist" }) });
      window.CommandBar.addAction({ name: "Lumen: deals", tags: ["lumen", "sale"], group: "Lumen", perform: () => openVault2({ view: "sales" }) });
    } catch {
    }
  }
  renderButton();
  onData(() => (renderButton(), alertDeals()));
  subscribe(renderButton);
}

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
var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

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
        deaths.push({ t: tsec, x: e.position.x, y: e.position.y, killer: champOf.get(e.killerId) || 0, attackers: 1 + assisting.length, allyNear });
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
      shards: [s.statPerk0, s.statPerk1, s.statPerk2].map((v) => v || 0)
    },
    items: [s.item0, s.item1, s.item2, s.item3, s.item4, s.item5, s.item6].map((v) => v || 0),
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
var KEY = "lumen.history.v1";
var NO_SYNC = /* @__PURE__ */ new Set(["ChampSelect", "GameStart", "InProgress", "Reconnect"]);
var PAGE = 20;
var pace = () => typeof window !== "undefined" && typeof window.__LUMEN_PACE === "number" ? window.__LUMEN_PACE : 300;
var history = {
  records: loadKey(KEY, []) || [],
  syncing: false,
  progress: { done: 0, total: 0 },
  lastError: null
};
var listeners3 = /* @__PURE__ */ new Set();
var emit3 = () => listeners3.forEach((fn) => {
  try {
    fn(history);
  } catch (e) {
    warn("history listener", e);
  }
});
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var missing = /* @__PURE__ */ new Set();
var phase = "None";
var running = null;
function persist() {
  const n = getSettings().historyWindow || 50;
  history.records.sort((a, b) => b.at - a.at);
  history.records = history.records.slice(0, n);
  saveKey(KEY, history.records);
}
async function listRiftGames(want) {
  const out = [];
  for (let beg = 0; beg < want * 3 && out.length < want; beg += PAGE) {
    const page = await get(`/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=${beg}&endIndex=${beg + PAGE - 1}`, null);
    const games = page && page.games && Array.isArray(page.games.games) ? page.games.games : [];
    if (!games.length) break;
    for (const g of games) if (g.mapId === 11 && isRiftQueue(g.queueId)) out.push(g);
    if (games.length < PAGE) break;
  }
  return out.slice(0, want);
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
        if (rec) history.records.push(rec);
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
function load_() {
  injectStyles();
  setVaultOpener(openVault2);
  initVault();
  initStage();
  initLauncher();
  watch();
  initHistory();
  setTimeout(load, 2500);
  window.Lumen = { open: openVault2, reload: load, history, syncHistory };
  log("ready");
}
export {
  init,
  load_ as load
};

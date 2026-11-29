// Reactive champion select. The native background is replaced by a stage that
// follows the skin you are on: full-bleed splash (animated where the client
// has a video), a slow drift, a wash in the skin's own colour, and a compact
// card that says honestly whether you own it and what it costs right now.

import { t } from "./i18n.js";
import { get, observe } from "./lcu.js";
import { data, load, onData, skinsForChampion } from "./data.js";
import { h, svg, fmt, timeLeft, fill } from "./dom.js";
import { icons } from "./icons.js";
import { paletteFor } from "./palette.js";
import { getSettings, isWished, toggleWish, subscribe } from "./store.js";
import { findRoot, csColumn } from "./csroot.js";

const NAME_SELECTORS = [".skin-name-text", ".skins-pane__skin-title"];

let openVault = () => {};
export const setVaultOpener = (fn) => (openVault = fn);

const st = {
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
  raf: 0,
};


function currentSkin() {
  const skins = skinsForChampion(st.championId);
  if (!skins.length) return null;
  // The session's selected skin is the truth for anything you own. The
  // carousel title only matters for a skin you don't own: the client lets you
  // look at it but never selects it, so the session can't tell us about it.
  const selected = skins.find((s) => s.id === st.sessionSkinId);
  if (st.carouselName) {
    const n = st.carouselName.trim().toLowerCase();
    const byName = skins.find((s) => s.name.toLowerCase() === n);
    if (byName && !byName.owned && !byName.isBase) return byName;
  }
  return selected || skins.find((s) => s.isBase) || skins[0];
}

// ---------- mounting ----------

function mount() {
  const root = findRoot();
  if (!root) return false;
  if (st.el && st.root === root && root.contains(st.el) && root.contains(st.card)) return true;
  unmount();
  st.root = root;
  if (getComputedStyle(root).position === "static") root.style.position = "relative";
  // Own stacking context: the stage (z -1) paints above the root's background
  // but below every piece of the client's champ select UI.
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

// ---------- rendering ----------

function showArt(skin) {
  const settings = getSettings();
  const useVideo = settings.video && skin.video;
  const src = useVideo ? skin.video : skin.splash;
  if (!src || src === st.shownSrc) return;
  st.shownSrc = src;

  const next = st.layers[1 - st.front];
  const prev = st.layers[st.front];
  next.replaceChildren();
  const media = useVideo
    ? h("video", { src, muted: true, loop: true, autoplay: true, playsinline: true, preload: "auto" })
    : h("img", { src, alt: "", decoding: "async" });
  if (useVideo) media.muted = true;

  const reveal = () => {
    if (st.shownSrc !== src) return;
    next.classList.add("is-front");
    prev.classList.remove("is-front");
    st.front = 1 - st.front;
  };
  if (useVideo) {
    media.addEventListener("loadeddata", reveal, { once: true });
    // A video that will not decode falls back to the still splash.
    media.addEventListener("error", () => {
      next.replaceChildren(h("img", { src: skin.splash, alt: "", onload: reveal }));
    }, { once: true });
  } else media.addEventListener("load", reveal, { once: true });
  next.append(media);
}

async function tint(skin) {
  const pal = await paletteFor(skin.tile || skin.splash);
  if (!st.el || st.skinId !== skin.id) return;
  for (const el of [st.el, st.card, document.querySelector(".lu-cs-col")]) {
    if (!el) continue;
    el.style.setProperty("--lu-accent", pal.accent);
    el.style.setProperty("--lu-deep", pal.deep);
    el.style.setProperty("--lu-glow", pal.glow);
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
  // Owned skins need no card: the client already says you have it. The card
  // still holds the name so the state is inspectable.
  const quiet = skin.owned || skin.isBase;
  st.card.classList.toggle("is-quiet", quiet);
  const wished = isWished(skin.id);
  const deadline = skin.offer ? timeLeft(skin.offer.endDate) : skin.sale ? timeLeft(skin.sale.endDate) : "";
  fill(
    st.card,
    h(
      "div",
      { class: "lu-skin-text" },
      h("div", { class: "lu-card-name", title: [skin.name, skin.line, skin.rarity].filter(Boolean).join(" · ") }, skin.isBase ? skin.champion : skin.name),
      h("div", { class: "lu-card-price" }, priceLine(skin), deadline ? h("span", { class: "lu-state is-muted" }, deadline) : null)
    ),
    h(
      "div",
      { class: "lu-card-actions" },
      quiet
        ? null
        : h(
            "button",
            {
              class: "lu-iconbtn" + (wished ? " is-on" : ""),
              "aria-pressed": wished ? "true" : "false",
              "aria-label": wished ? t("Remove from wishlist") : t("Add to wishlist"),
              title: wished ? t("Remove from wishlist") : t("Add to wishlist"),
              onclick: () => toggleWish(skin.id),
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
  const settings = getSettings();
  if (!st.inSession || !settings.stage || !st.championId) return unmount();
  if (!data.ready) return;
  if (!mount()) return;
  st.el.classList.toggle("lu-motion", settings.motion);
  const skin = currentSkin();
  if (!skin) return;
  const changed = skin.id !== st.skinId;
  st.skinId = skin.id;
  showArt(skin);
  renderCard(skin);
  if (changed) tint(skin);
}

// ---------- inputs ----------

function readCarouselName() {
  for (const s of NAME_SELECTORS) {
    const el = document.querySelector(s);
    if (el && el.textContent.trim()) return el.textContent.trim();
  }
  // Class names differ between client versions, so fall back to the text:
  // a visible element in champ select whose whole text is one of this
  // champion's non-base skin names is the carousel title.
  const root = st.root || findRoot();
  if (!root || !st.championId) return "";
  const names = new Map(skinsForChampion(st.championId).filter((k) => !k.isBase).map((k) => [k.name.toLowerCase(), k.name]));
  if (!names.size) return "";
  return findText(root, names) || "";
}

// Depth-first text search that also enters shadow roots (the client's
// lol-uikit components keep their text there).
function findText(node, names, depth = 0) {
  if (depth > 40) return null;
  for (let c = node.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 3) {
      const t = c.nodeValue.trim().toLowerCase();
      if (t && names.has(t)) {
        const el = c.parentElement || (node.host ? node.host : null);
        if (el && !el.closest?.(".lu-cs-col, #lu-stage") && el.getClientRects().length) return names.get(t);
      }
    } else if (c.nodeType === 1) {
      if (c.id === "lu-stage" || c.classList.contains("lu-cs-col")) continue;
      if (c.shadowRoot) {
        const hit = findText(c.shadowRoot, names, depth + 1);
        if (hit) return hit;
      }
      const hit = findText(c, names, depth + 1);
      if (hit) return hit;
    }
  }
  return null;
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
      if (name !== st.carouselName || rootGone || (!st.el && findRoot())) {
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
  if (!session || (event && event.eventType === "Delete")) {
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

export function initStage() {
  observe("/lol-champ-select/v1/session", onSession);
  // Plugin reloads can land mid champ select, before any socket event.
  get("/lol-champ-select/v1/session", null).then((s) => s && onSession(s));
  onData(render);
  subscribe(render);
}

// For the preview harness and for debugging from the devtools console.
export const _stage = { onSession, render, st };

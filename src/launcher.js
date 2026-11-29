// Corner button, keyboard shortcut, Pengu command bar entry, and deal alerts.

import { t } from "./i18n.js";
import { data, onData } from "./data.js";
import { h, svg, fmt, timeLeft, rescueClicks } from "./dom.js";
import { icons } from "./icons.js";
import { findRoot } from "./csroot.js";
import { openPlayers } from "./insights/lobby.js";
import { getSettings, subscribe, wishIds, unseenSaleKeys, markSalesSeen } from "./store.js";
import { openVault, toggleVault } from "./vault.js";

// The Lumen button lives in the client's bottom right bar, right after the
// microphone, and looks like the buttons around it. If a client version has
// no such bar, it falls back to a fixed corner button.
const BAR = ".alpha-version-panel";
const ID = "lu-launcher";
let clicksBound = false;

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

const findButton = () => document.getElementById(ID);

function createButton() {
  return h("button", { id: ID, type: "button", "aria-label": t("Open Lumen Vault (Ctrl+Shift+L)"), title: t("Lumen  ·  Ctrl+Shift+L") }, svg(icons.mark));
}

function placeButton() {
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
  // Champ select has no social bar, and its bottom-left corner is the chat.
  // Lumen's own panel and Ctrl+Shift+L cover that screen, so no loose button.
  button.hidden = !bar && Boolean(findRoot());
  button.classList.toggle("has-deal", data.ready && dealKeys().length > 0);
  if (!clicksBound) {
    clicksBound = true;
    // One handler for mouse and keyboard, found by id on every click.
    rescueClicks(findButton, () => toggleVault());
  }
}

// The client builds and rebuilds its bar after Lumen loads. Re-check, at most
// a few times a second, that the button is still where it belongs.
let queued = false;
function watchBar() {
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      const b = findButton();
      const bar = document.querySelector(BAR);
      if (!b || (bar && b.parentElement !== bar) || (!bar && b.parentElement !== document.body)) placeButton();
    }, 250);
  });
  mo.observe(document.body, { childList: true, subtree: true });
}

const renderButton = placeButton;

function alertDeals() {
  if (!data.ready || !getSettings().saleAlerts) return;
  const fresh = unseenSaleKeys(dealKeys());
  if (!fresh.length) return;
  markSalesSeen(fresh);
  const first = data.skinById.get(Number(fresh[0].split(":")[1]));
  const deal = first.offer && fresh[0].startsWith("offer") ? first.offer : first.sale;
  const more = fresh.length - 1;
  const inShop = first.offer && fresh[0].startsWith("offer");
  const left = timeLeft(deal.endDate);
  const msg =
    t(inShop ? "{skin} from your wishlist is {cost} RP in Your Shop." : "{skin} from your wishlist is {cost} RP this week.", { skin: first.name, cost: fmt(deal.cost) }) +
    (left ? ` (${left})` : "") +
    (more > 0 ? " " + (more === 1 ? t("1 more wishlisted skin is discounted.") : t("{n} more wishlisted skins are discounted.", { n: more })) : "");
  if (window.Toast) window.Toast.success(msg);
  else console.log("[Lumen]", msg);
}

export function initLauncher() {
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === "L" || e.key === "l")) {
      e.preventDefault();
      toggleVault();
    }
  });
  if (window.CommandBar && typeof window.CommandBar.addAction === "function") {
    try {
      window.CommandBar.addAction({ name: t("Lumen: open Vault"), legend: "Ctrl+Shift+L", tags: ["lumen", "skins", "wishlist"], group: "Lumen", perform: () => openVault() });
      window.CommandBar.addAction({ name: t("Lumen: wishlist"), tags: ["lumen", "wishlist"], group: "Lumen", perform: () => openVault({ view: "wishlist" }) });
      window.CommandBar.addAction({ name: t("Lumen: game analysis"), tags: ["lumen", "players", "premade"], group: "Lumen", perform: () => openPlayers() || (window.Toast && window.Toast.success(t("The game analysis appears in normal champ select and when a game starts."))) });
      window.CommandBar.addAction({ name: t("Lumen: deals"), tags: ["lumen", "sale"], group: "Lumen", perform: () => openVault({ view: "sales" }) });
    } catch {
      /* older Pengu builds have a different CommandBar shape */
    }
  }
  renderButton();
  watchBar();
  onData(() => (renderButton(), alertDeals()));
  subscribe(renderButton);
}

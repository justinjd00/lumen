// Corner button, keyboard shortcut, Pengu command bar entry, and deal alerts.

import { data, onData } from "./data.js";
import { h, svg, fmt, timeLeft, rescueClicks } from "./dom.js";
import { icons } from "./icons.js";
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
  return h("button", { id: ID, type: "button", "aria-label": "Open Lumen Vault (Ctrl+Shift+L)", title: "Lumen  ·  Ctrl+Shift+L" }, svg(icons.mark));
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
  const msg =
    `${first.name} from your wishlist is ${fmt(deal.cost)} RP${first.offer && fresh[0].startsWith("offer") ? " in Your Shop" : " this week"}` +
    (timeLeft(deal.endDate) ? `, ${timeLeft(deal.endDate)}` : "") +
    "." +
    (more > 0 ? ` ${more} more wishlisted ${more === 1 ? "skin is" : "skins are"} discounted.` : "");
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
      window.CommandBar.addAction({ name: "Lumen: open Vault", legend: "Ctrl+Shift+L", tags: ["lumen", "skins", "wishlist"], group: "Lumen", perform: () => openVault() });
      window.CommandBar.addAction({ name: "Lumen: wishlist", tags: ["lumen", "wishlist"], group: "Lumen", perform: () => openVault({ view: "wishlist" }) });
      window.CommandBar.addAction({ name: "Lumen: deals", tags: ["lumen", "sale"], group: "Lumen", perform: () => openVault({ view: "sales" }) });
    } catch {
      /* older Pengu builds have a different CommandBar shape */
    }
  }
  renderButton();
  watchBar();
  onData(() => (renderButton(), alertDeals()));
  subscribe(renderButton);
}

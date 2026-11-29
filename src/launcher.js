// Corner button, keyboard shortcut, Pengu command bar entry, and deal alerts.

import { data, onData } from "./data.js";
import { h, svg, fmt, timeLeft, rescueClicks } from "./dom.js";
import { icons } from "./icons.js";
import { getSettings, subscribe, wishIds, unseenSaleKeys, markSalesSeen } from "./store.js";
import { openVault, toggleVault } from "./vault.js";

let button = null;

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
      { id: "lu-launcher", type: "button", "aria-label": "Open Lumen Vault (Ctrl+Shift+L)", title: "Lumen Vault  ·  Ctrl+Shift+L" },
      svg(icons.mark)
    );
    document.body.append(button);
    // One handler for mouse and keyboard; also works under client layers.
    rescueClicks(button, () => toggleVault());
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
  onData(() => (renderButton(), alertDeals()));
  subscribe(renderButton);
}

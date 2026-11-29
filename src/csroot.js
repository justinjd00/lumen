// The champ select root element and Lumen's card column inside it.
// The skin card, Matchup Memory and Smart Pick stack in this column. A slim
// bar on top moves the column (drag) and folds it away (button), and Lumen
// remembers both, because champ select layouts differ between client
// versions and screen sizes. Double-click the bar to put it back.

import { t } from "./i18n.js";
import { loadKey, saveKey } from "./store.js";
import { h, svg } from "./dom.js";
import { icons } from "./icons.js";

const ROOT_SELECTORS = [".champion-select", "#champion-select", ".champ-select-root"];
const KEY_POS = "lumen.csPos.v2";
const KEY_FOLD = "lumen.csFolded";

export function findRoot() {
  for (const s of ROOT_SELECTORS) {
    const el = document.querySelector(s);
    if (el) return el;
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
  const left = Math.max(0, Math.min(r.width - w, pos.x * r.width));
  const top = Math.max(0, Math.min(r.height - 40, pos.y * r.height));
  col.style.left = `${Math.round(left)}px`;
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
    const left = Math.max(0, Math.min(drag.r.width - drag.w, e.clientX - drag.r.left - drag.dx));
    const top = Math.max(0, Math.min(drag.r.height - 40, e.clientY - drag.r.top - drag.dy));
    col.style.left = `${Math.round(left)}px`;
    col.style.top = `${Math.round(top)}px`;
    col.classList.add("is-placed");
  });
  const end = () => {
    if (!drag) return;
    const { r, moved } = drag;
    drag = null;
    col.classList.remove("is-dragging");
    // A click without movement is not a move: keep whatever was saved.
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

// Returns the container the cards go into (inside the column).
export function csColumn(root = findRoot()) {
  if (!root) return null;
  let col = root.querySelector(":scope > .lu-cs-col");
  if (!col) {
    col = h("div", { class: "lu-cs-col" });
    const cards = h("div", { class: "lu-cs-cards" });
    col.append(makeBar(col, root), cards);
    // An empty column (ban phase, cards turned off) shows nothing at all.
    const sync = () => col.classList.toggle("is-empty", cards.childElementCount === 0);
    new MutationObserver(sync).observe(cards, { childList: true });
    sync();
    root.append(col);
    setFolded(col, Boolean(loadKey(KEY_FOLD, false)));
    applyPosition(col, root);
  }
  return col.querySelector(".lu-cs-cards");
}

export function removeColumn() {
  document.querySelectorAll(".lu-cs-col").forEach((el) => el.remove());
}

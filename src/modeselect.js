// Mode Selector Tweaks: hide the tabs, game cards and queues you never play.
// Purely visual: Lumen adds a class to the client's own elements, nothing is
// sent to the client. Customise right in the mode selector with Lumen's
// button; each item gets an eye toggle. Hidden items are keyed by stable
// ids (tab category, game mode, queue id), so they survive language changes.

import { get } from "./lcu.js";
import { h, svg } from "./dom.js";
import { icons } from "./icons.js";
import { loadKey, saveKey } from "./store.js";
import { t } from "./i18n.js";

const KEY = "lumen.modeSelect.v1";
const SCREEN = ".parties-game-select-screen";

const ms = {
  hidden: normalize(loadKey(KEY, null)),
  editing: false,
  queues: new Map(), // lowercased description -> queue id
  queuesLoaded: false,
  queued: false,
  listeners: new Set(),
};

function normalize(v) {
  const o = v && typeof v === "object" ? v : {};
  return { navs: arr(o.navs), modes: arr(o.modes), queues: arr(o.queues) };
}
function arr(a) {
  return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
}

export const hiddenCount = () => ms.hidden.navs.length + ms.hidden.modes.length + ms.hidden.queues.length;
export const onModeSelect = (fn) => (ms.listeners.add(fn), () => ms.listeners.delete(fn));

export function resetModeSelect() {
  ms.hidden = normalize(null);
  saveKey(KEY, ms.hidden);
  apply();
  ms.listeners.forEach((fn) => fn());
}

// ---------- keys for the client's elements ----------

function queueName(div) {
  const n = div.querySelector(".queue-id");
  return (n ? n.textContent : div.textContent).trim();
}

function keyOf(kind, el) {
  if (kind === "navs") return el.getAttribute("data-category") || "";
  if (kind === "modes") return el.getAttribute("data-game-mode") || "";
  const name = queueName(el);
  const id = ms.queues.get(name.toLowerCase());
  return id ? `q${id}` : `name:${name.toLowerCase()}`;
}

function items(screen) {
  return [
    ...[...screen.querySelectorAll(".parties-game-navs-item[data-category]")].map((el) => ["navs", el]),
    ...[...screen.querySelectorAll(".game-type-card[data-game-mode]")].map((el) => ["modes", el]),
    ...[...screen.querySelectorAll(".parties-game-type-card-category-div")].map((el) => ["queues", el]),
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

// ---------- applying ----------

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

function chipFor(kind, el, key) {
  let chip = el.querySelector(":scope > .lu-ms-chip");
  if (!chip) {
    chip = h("span", { class: "lu-ms-chip", role: "button", tabindex: "0" });
    el.append(chip);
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
  for (const [kind, el] of items(screen)) {
    const key = keyOf(kind, el);
    if (!key) continue;
    // The item you have selected stays visible, or the screen would lose it.
    const selected = el.classList.contains("selected") || el.getAttribute("active") === "true";
    el.classList.toggle("lu-ms-hidden", isHidden(kind, key) && !selected && !ms.editing);
    el.classList.toggle("lu-ms-off", isHidden(kind, key) && ms.editing);
    if (ms.editing) chipFor(kind, el, key);
    else {
      const chip = el.querySelector(":scope > .lu-ms-chip");
      if (chip) chip.remove();
    }
  }
  // The client spreads the cards with space-between; with some hidden that
  // pushes the rest to the edges, so the row packs from the left instead.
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

// The chips and the button live inside the client's own clickable elements,
// so their clicks are caught before the client sees them.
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

export function initModeSelect() {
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
  check(); // the mode selector may already be open when Lumen loads
}

// For tests.
export const _modeSelect = ms;

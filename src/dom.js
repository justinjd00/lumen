// Tiny DOM helpers. No framework: the client already runs plenty of code and
// Lumen should add as little as possible to it.
import { t, getLang } from "./i18n.js";

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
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
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

// Element.replaceChildren stringifies null; this skips empty slots.
export function fill(el, ...children) {
  el.replaceChildren();
  append(el, children);
  return el;
}

export function svg(markup) {
  const t = document.createElement("template");
  t.innerHTML = markup.trim();
  return t.content.firstChild;
}

export const fmt = (n) => (typeof n === "number" ? n.toLocaleString(getLang() === "de" ? "de-DE" : "en-US") : "");

export function timeLeft(iso) {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (!(ms > 0)) return "";
  const hours = Math.floor(ms / 3.6e6);
  if (hours < 1) return t("ends within the hour");
  if (hours < 48) return t("{n} h left", { n: hours });
  return t("{n} days left", { n: Math.round(hours / 24) });
}

export function waitFor(selector, root = document, timeout = 0) {
  return new Promise((resolve) => {
    const found = root.querySelector(selector);
    if (found) return resolve(found);
    const mo = new MutationObserver(() => {
      const el = root.querySelector(selector);
      if (el) {
        mo.disconnect();
        resolve(el);
      }
    });
    mo.observe(root === document ? document.documentElement : root, { childList: true, subtree: true });
    if (timeout) setTimeout(() => (mo.disconnect(), resolve(null)), timeout);
  });
}

// The League client stacks its own transparent layers over the whole window,
// which can swallow clicks meant for elements Lumen adds. This catches clicks
// on `el`'s area in the capture phase, before any client layer sees them.
// It only steps in when no other Lumen surface lies on top of that spot.
const LUMEN_SURFACES = "#lu-vault, #lu-tilt, .lu-settings";
//
// `target` is an element or a function that finds it. Pass a function for
// anything that lives in the client's own DOM: the client can replace nodes,
// so the element is looked up again on every event instead of being held.
export function rescueClicks(target, onActivate) {
  const get = typeof target === "function" ? target : () => target;
  const inside = (e, el) => {
    if (!el.isConnected || !e.isTrusted) return false;
    const r = el.getBoundingClientRect();
    if (!(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)) return false;
    const top = document.elementFromPoint(e.clientX, e.clientY);
    return !(top && top !== el && !el.contains(top) && top.closest(LUMEN_SURFACES));
  };
  const swallow = (e) => {
    const el = get();
    if (!el) return false;
    if (e.target === el || el.contains(e.target) || inside(e, el)) {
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

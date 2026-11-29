// Tiny DOM helpers. No framework: the client already runs plenty of code and
// Lumen should add as little as possible to it.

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

export const fmt = (n) => (typeof n === "number" ? n.toLocaleString("en-US") : "");

export function timeLeft(iso) {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (!(ms > 0)) return "";
  const hours = Math.floor(ms / 3.6e6);
  if (hours < 1) return "ends within the hour";
  if (hours < 48) return `${hours} h left`;
  return `${Math.round(hours / 24)} days left`;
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

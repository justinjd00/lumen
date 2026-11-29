// Thin LCU client. Inside the League Client, plugins can call the local API
// with same-origin fetch. Every call fails soft: a missing endpoint after a
// client update returns the fallback instead of throwing.

const log = (...a) => console.log("%c[Lumen]", "color:#c8aa6e", ...a);
export const warn = (...a) => console.warn("[Lumen]", ...a);

export async function get(path, fallback = null) {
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

export async function send(method, path, body) {
  try {
    const res = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return res.ok;
  } catch (e) {
    warn(method, "failed", path, e);
    return false;
  }
}

// Socket observation. Pengu hands us context.socket in init(); we keep it here
// so every module can subscribe without passing the context around.
let socket = null;
const pending = [];

export function bindSocket(s) {
  socket = s;
  while (pending.length) {
    const [uri, fn] = pending.shift();
    socket.observe(uri, fn);
  }
}

export function observe(uri, fn) {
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

export { log };

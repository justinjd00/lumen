// Persistence through Pengu's DataStore, with a localStorage fallback so the
// mock harness (and very old Pengu builds) still work.

const KEY_WISH = "lumen.wishlist";
const KEY_SETTINGS = "lumen.settings";
const KEY_SEEN_SALES = "lumen.seenSales";

const backend = {
  get(key, fallback) {
    try {
      if (window.DataStore) {
        const v = window.DataStore.get(key);
        return v === undefined || v === null ? fallback : v;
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
      /* storage can be unavailable; Lumen keeps working in memory */
    }
  },
};

export const DEFAULT_SETTINGS = {
  stage: true, // reactive champ select
  motion: true, // slow drift + parallax on the stage
  video: true, // animated splash where the client has one
  launcher: true, // small Lumen button in the client corner
  saleAlerts: true, // toast when a wishlist skin is discounted
  euroPer1000Rp: 0, // 0 = hide euro estimate; user sets their own rate
  filmAuto: false, // open Film Room by itself after a game
  tiltGuard: false, // opt-in
  tiltLosses: 2,
  tiltMinutes: 5,
  csCards: true, // Matchup Memory and Smart Pick in champ select
  playerAnalysis: true, // game analysis: all players at game start, visible teammates in normal champ select
  playerAnalysisAuto: true, // open the game analysis by itself when a game starts
  historyWindow: 50,
};

// Generic persisted values for other modules (history cache and so on).
export const loadKey = (key, fallback) => backend.get(key, fallback);
export const saveKey = (key, value) => backend.set(key, value);

const listeners = new Set();
let wishlist = new Set(backend.get(KEY_WISH, []));
let settings = { ...DEFAULT_SETTINGS, ...backend.get(KEY_SETTINGS, {}) };

function emit() {
  for (const fn of listeners) fn();
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const isWished = (id) => wishlist.has(id);
export const wishIds = () => [...wishlist];

export function toggleWish(id) {
  if (wishlist.has(id)) wishlist.delete(id);
  else wishlist.add(id);
  backend.set(KEY_WISH, [...wishlist]);
  emit();
  return wishlist.has(id);
}

export const getSettings = () => settings;

export function setSetting(key, value) {
  settings = { ...settings, [key]: value };
  backend.set(KEY_SETTINGS, settings);
  emit();
}

// Remember which sale alerts were already shown, so a toast appears once per
// sale and not on every client start.
export function unseenSaleKeys(keys) {
  const seen = new Set(backend.get(KEY_SEEN_SALES, []));
  return keys.filter((k) => !seen.has(k));
}

export function markSalesSeen(keys) {
  const seen = backend.get(KEY_SEEN_SALES, []);
  const merged = [...new Set([...seen, ...keys])].slice(-300);
  backend.set(KEY_SEEN_SALES, merged);
}

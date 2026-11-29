// Builds one model of champions and skins from what the local client already
// knows: game data (names, art, skin lines), the catalog (ownership, prices),
// weekly sales, Your Shop, loot (shards, essence), wallet and mastery.

import { t } from "./i18n.js";
import { get, observe, warn } from "./lcu.js";

const GD = "/lol-game-data/assets/v1";

const state = {
  ready: false,
  champions: [], // sorted by mastery, then name
  championById: new Map(),
  skinById: new Map(),
  wallet: { rp: null, orange: null, mythic: null },
  sales: [], // skin ids currently on weekly sale
  loadedAt: 0,
};

const listeners = new Set();
export const onData = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const emit = () => listeners.forEach((fn) => fn(state));
export const data = state;

const RARITY = {
  kNoRarity: null,
  kRare: "Rare",
  kEpic: "Epic",
  kLegendary: "Legendary",
  kMythic: "Mythic",
  kUltimate: "Ultimate",
  kExalted: "Exalted",
  kTranscendent: "Transcendent",
};

function currencyLabel(c) {
  if (!c) return "";
  if (c === "RP") return "RP";
  if (/mythic|ME/i.test(c)) return "ME";
  if (/IP|BE|blue/i.test(c)) return "BE";
  return c;
}

function rpPrice(prices) {
  if (!Array.isArray(prices) || !prices.length) return null;
  const p = prices.find((x) => x.currency === "RP") || prices[0];
  if (!p || !(p.cost > 0)) return null;
  return { cost: p.cost, currency: currencyLabel(p.currency) };
}

async function loadStatic() {
  const [skins, champs, lines] = await Promise.all([
    get(`${GD}/skins.json`, {}),
    get(`${GD}/champion-summary.json`, []),
    get(`${GD}/skinlines.json`, []),
  ]);
  const lineName = new Map((lines || []).map((l) => [l.id, l.name]));
  return { skins: skins || {}, champs: champs || [], lineName };
}

async function loadAccount() {
  const [catalog, sales, offers, loot, mastery, rp, wallet] = await Promise.all([
    get("/lol-catalog/v1/items/CHAMPION_SKIN", null),
    get("/lol-store/v1/catalog/sales", []),
    get("/lol-yourshop/v1/offers", []),
    get("/lol-loot/v1/player-loot", []),
    get("/lol-champion-mastery/v1/local-player/champion-mastery", []),
    get("/lol-inventory/v1/wallet/RP", null),
    get("/lol-store/v1/wallet", null),
  ]);
  // Older clients have no catalog plugin; the inventory still knows ownership.
  let ownedFallback = null;
  if (!Array.isArray(catalog)) {
    const inv = await get("/lol-inventory/v2/inventory/CHAMPION_SKIN", []);
    ownedFallback = new Set((inv || []).map((i) => i.itemId));
  }
  return { catalog: catalog || [], sales, offers, loot, mastery, rp, wallet, ownedFallback };
}

function firstNumber(obj) {
  if (typeof obj === "number") return obj;
  if (!obj || typeof obj !== "object") return null;
  for (const v of Object.values(obj)) if (typeof v === "number") return v;
  return null;
}

function build(stat, acc) {
  const catalogById = new Map();
  for (const item of acc.catalog) {
    if (item && item.inventoryType === "CHAMPION_SKIN" && item.subInventoryType !== "RECOLOR") {
      catalogById.set(item.itemId, item);
    }
  }

  const saleById = new Map();
  for (const s of Array.isArray(acc.sales) ? acc.sales : []) {
    if (!s || !s.item || s.item.inventoryType !== "CHAMPION_SKIN" || !s.sale) continue;
    const p = rpPrice(s.sale.prices);
    if (p) saleById.set(s.item.itemId, { cost: p.cost, endDate: s.sale.endDate || null });
  }

  const offerById = new Map();
  for (const o of Array.isArray(acc.offers) ? acc.offers : []) {
    if (!o || !o.revealed || o.owned || !o.skinId) continue;
    offerById.set(o.skinId, {
      cost: o.discountPrice,
      original: o.originalPrice,
      endDate: o.expirationDate || null,
    });
  }

  const shardById = new Map();
  const permanentById = new Set();
  let orange = null;
  let mythic = null;
  for (const l of Array.isArray(acc.loot) ? acc.loot : []) {
    if (!l) continue;
    if (l.lootId === "CURRENCY_cosmetic") orange = l.count;
    else if (l.lootId === "CURRENCY_mythic") mythic = l.count;
    else if (l.type === "SKIN_RENTAL" && l.storeItemId) {
      shardById.set(l.storeItemId, { count: l.count || 1, essence: l.upgradeEssenceValue || null });
    } else if (l.type === "SKIN" && l.storeItemId) permanentById.add(l.storeItemId);
  }

  const masteryById = new Map(
    (Array.isArray(acc.mastery) ? acc.mastery : []).map((m) => [m.championId, m.championPoints || 0])
  );

  const champions = new Map();
  for (const c of stat.champs) {
    if (!c || c.id <= 0) continue;
    champions.set(c.id, {
      id: c.id,
      name: c.name,
      alias: c.alias,
      icon: c.squarePortraitPath,
      mastery: masteryById.get(c.id) || 0,
      skins: [],
    });
  }

  const skinById = new Map();
  for (const raw of Object.values(stat.skins)) {
    if (!raw || raw.skinClassification !== "kChampion") continue;
    const championId = Math.floor(raw.id / 1000);
    const champ = champions.get(championId);
    if (!champ) continue;
    const item = catalogById.get(raw.id);
    const owned = raw.isBase
      ? true
      : acc.ownedFallback
        ? acc.ownedFallback.has(raw.id)
        : Boolean(item && item.owned);
    const lineId = raw.skinLines && raw.skinLines[0] ? raw.skinLines[0].id : null;
    const price = item ? rpPrice(item.prices) : null;
    const sale = saleById.get(raw.id) || null;
    const offer = offerById.get(raw.id) || null;
    const skin = {
      id: raw.id,
      championId,
      champion: champ.name,
      name: raw.name,
      isBase: Boolean(raw.isBase),
      rarity: RARITY[raw.rarity] ? t(RARITY[raw.rarity]) : null,
      legacy: Boolean(raw.isLegacy),
      line: lineId ? stat.lineName.get(lineId) || null : null,
      description: raw.description || "",
      splash: raw.uncenteredSplashPath || raw.splashPath,
      splashCentered: raw.splashPath,
      tile: raw.tilePath,
      card: raw.loadScreenPath || raw.tilePath,
      video: raw.collectionSplashVideoPath || raw.splashVideoPath || null,
      chromas: Array.isArray(raw.chromas) ? raw.chromas.length : 0,
      owned,
      price,
      purchasable: Boolean(price) && !owned,
      sale: !owned && sale && price ? { ...sale, original: price.cost } : null,
      offer: !owned ? offer : null,
      shard: !owned ? shardById.get(raw.id) || null : null,
      permanentInLoot: !owned && permanentById.has(raw.id),
    };
    skin.bestCost = bestCost(skin);
    champ.skins.push(skin);
    skinById.set(skin.id, skin);
  }

  // Mode-only copies of champions (ids 60000+) have no base skin; skip them.
  const list = [...champions.values()].filter((c) => c.skins.some((s) => s.isBase));
  for (const c of list) {
    c.skins.sort((a, b) => a.id - b.id);
    const missing = c.skins.filter((s) => !s.owned && !s.isBase);
    c.ownedCount = c.skins.filter((s) => s.owned && !s.isBase).length;
    c.totalCount = c.skins.filter((s) => !s.isBase).length;
    c.completeCost = missing.reduce((sum, s) => sum + (s.price && s.price.currency === "RP" ? s.price.cost : 0), 0);
  }
  list.sort((a, b) => b.mastery - a.mastery || a.name.localeCompare(b.name));

  state.champions = list;
  state.championById = new Map(list.map((c) => [c.id, c]));
  state.skinById = skinById;
  state.sales = [...saleById.keys()].filter((id) => skinById.has(id) && !skinById.get(id).owned);
  state.wallet = {
    rp: acc.wallet && typeof acc.wallet.rp === "number" ? acc.wallet.rp : firstNumber(acc.rp),
    orange,
    mythic,
  };
  state.ready = true;
  state.loadedAt = Date.now();
}

// The cheapest honest way to get a skin right now, in RP. Shards are not RP,
// they are reported separately as a path.
export function bestCost(skin) {
  const options = [];
  if (skin.price && skin.price.currency === "RP") options.push(skin.price.cost);
  if (skin.sale) options.push(skin.sale.cost);
  if (skin.offer && skin.offer.cost > 0) options.push(skin.offer.cost);
  return options.length ? Math.min(...options) : null;
}

let staticCache = null;
let loading = null;

export function load() {
  if (loading) return loading;
  loading = (async () => {
    try {
      if (!staticCache) staticCache = await loadStatic();
      const acc = await loadAccount();
      build(staticCache, acc);
      emit();
    } catch (e) {
      warn("data load failed", e);
    } finally {
      loading = null;
    }
    return state;
  })();
  return loading;
}

// Ownership, loot and wallet change after purchases and crafting. Refresh,
// debounced, whenever the client reports such a change.
let refreshTimer = 0;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(load, 1500);
}

export function watch() {
  for (const uri of [
    "/lol-inventory/v1/wallet",
    "/lol-inventory/v2/inventory/CHAMPION_SKIN",
    "/lol-loot/v1/player-loot",
    "/lol-yourshop/v1/offers",
  ]) {
    observe(uri, scheduleRefresh);
  }
}

export function skinsForChampion(championId) {
  const c = state.championById.get(championId);
  return c ? c.skins : [];
}

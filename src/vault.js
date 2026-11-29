// The Vault: every skin for your champions, honest about what you own, with a
// wishlist that is matched against weekly sales, Your Shop and your loot.

import { t } from "./i18n.js";
import { hiddenCount, resetModeSelect } from "./modeselect.js";
import { data, load, onData } from "./data.js";
import { send } from "./lcu.js";
import { h, svg, fmt, timeLeft, fill } from "./dom.js";
import { icons } from "./icons.js";
import { paletteFor } from "./palette.js";
import { getSettings, setSetting, isWished, toggleWish, wishIds, subscribe } from "./store.js";
import { filmRoomView, film, currentFilmRecord } from "./insights/filmroom.js";
import { onHistory, clearHistory, syncHistory, history } from "./insights/history.js";

const ui = {
  open: false,
  view: "collection", // collection | wishlist | sales
  championId: 0,
  skinId: 0, // detail open when set
  query: "",
  owned: "all", // all | owned | missing  (collection filter, kept while switching champions)
  settingsOpen: false,
  el: null,
  lastFocus: null,
};

// ---------- helpers ----------

function euro(rp) {
  const rate = getSettings().euroPer1000Rp;
  if (!rate || !rp) return "";
  return t("about €{v}", { v: ((rp / 1000) * rate).toFixed(2) });
}

function dealOf(skin) {
  if (skin.owned) return null;
  if (skin.offer && (!skin.sale || skin.offer.cost <= skin.sale.cost)) {
    return { kind: "Your Shop", cost: skin.offer.cost, original: skin.offer.original, endDate: skin.offer.endDate };
  }
  if (skin.sale) return { kind: "Sale", cost: skin.sale.cost, original: skin.sale.original, endDate: skin.sale.endDate };
  return null;
}

function pct(deal) {
  if (!deal || !deal.original) return "";
  return `−${Math.round((1 - deal.cost / deal.original) * 100)}%`;
}

function shardHint(skin) {
  if (!skin.shard) return null;
  const need = skin.shard.essence;
  const have = data.wallet.orange;
  if (need && typeof have === "number") {
    return have >= need
      ? t("You have a shard. Upgrade for {n} orange essence, you have enough.", { n: fmt(need) })
      : t("You have a shard. Upgrade needs {n} orange essence, you have {have}.", { n: fmt(need), have: fmt(have) });
  }
  return t("You have a shard of this skin in your loot.");
}

function stateLine(skin) {
  if (skin.isBase) return h("span", { class: "lu-state is-muted" }, t("Default"));
  if (skin.owned) return h("span", { class: "lu-state is-owned" }, svg(icons.check), t("Owned"));
  const deal = dealOf(skin);
  if (deal) {
    return [
      h("span", { class: "lu-state is-deal" }, `${fmt(deal.cost)} RP`),
      h("s", { class: "lu-was" }, fmt(deal.original)),
    ];
  }
  if (skin.price) return h("span", { class: "lu-state" }, `${fmt(skin.price.cost)} ${skin.price.currency}`);
  return h("span", { class: "lu-state is-muted" }, skin.legacy ? t("Legacy") : t("Not in store"));
}

// ---------- pieces ----------

function heartButton(skin, extraClass = "") {
  if (skin.owned || skin.isBase) return null;
  const on = isWished(skin.id);
  return h(
    "button",
    {
      class: `lu-heart ${extraClass}${on ? " is-on" : ""}`,
      "aria-pressed": on ? "true" : "false",
      "aria-label": on ? t("Remove {skin} from wishlist", { skin: skin.name }) : t("Add {skin} to wishlist", { skin: skin.name }),
      title: on ? t("Remove from wishlist") : t("Add to wishlist"),
      onclick: (e) => {
        e.stopPropagation();
        toggleWish(skin.id);
      },
    },
    svg(on ? icons.heartFill : icons.heart)
  );
}

function skinCard(skin) {
  const deal = dealOf(skin);
  return h(
    "div",
    {
      class: "lu-skin" + (skin.owned ? " is-owned" : "") + (deal ? " has-deal" : ""),
      role: "button",
      tabindex: "0",
      "aria-label": `${skin.name}, ${skin.owned ? t("owned") : t("not owned")}`,
      onclick: () => openDetail(skin),
      onkeydown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetail(skin);
        }
      },
    },
    h(
      "div",
      { class: "lu-skin-art" },
      h("img", { src: skin.card, alt: "", loading: "lazy", decoding: "async" }),
      deal ? h("span", { class: "lu-flag" }, deal.kind === "Your Shop" ? t("Your Shop") : pct(deal)) : null,
      skin.shard ? h("span", { class: "lu-shard-pip", title: t("Shard in your loot") }, svg(icons.shard)) : null,
      heartButton(skin, "on-art")
    ),
    h("div", { class: "lu-skin-name" }, skin.isBase ? t("{champ}, default", { champ: skin.champion }) : skin.name),
    h("div", { class: "lu-skin-state" }, stateLine(skin))
  );
}

function topBar() {
  const wishCount = wishIds().filter((id) => data.skinById.has(id) && !data.skinById.get(id).owned).length;
  const saleCount = data.sales.length + countOffers();
  const tab = (id, label, count) =>
    h(
      "button",
      {
        class: "lu-tab" + (ui.view === id ? " is-active" : ""),
        role: "tab",
        "aria-selected": ui.view === id ? "true" : "false",
        onclick: () => setView(id),
      },
      label,
      count ? h("span", { class: "lu-tab-count" }, String(count)) : null
    );
  const w = data.wallet;
  const wallet = [
    typeof w.rp === "number" ? `${fmt(w.rp)} RP` : null,
    typeof w.orange === "number" ? t("{n} orange essence", { n: fmt(w.orange) }) : null,
  ].filter(Boolean);
  return h(
    "header",
    { class: "lu-top" },
    h("div", { class: "lu-brand" }, svg(icons.mark), h("span", null, "Lumen")),
    h("nav", { class: "lu-tabs", role: "tablist" }, tab("collection", t("Collection")), tab("wishlist", t("Wishlist"), wishCount), tab("sales", t("Deals"), saleCount), tab("film", t("Film Room"))),
    h("div", { class: "lu-wallet" }, wallet.join("   ")),
    h(
      "button",
      { class: "lu-iconbtn" + (ui.settingsOpen ? " is-on" : ""), "aria-label": t("Settings"), "aria-expanded": ui.settingsOpen ? "true" : "false", onclick: () => ((ui.settingsOpen = !ui.settingsOpen), render()) },
      svg(icons.gear)
    ),
    h("button", { class: "lu-iconbtn", "aria-label": t("Close Lumen"), onclick: closeVault }, svg(icons.close))
  );
}

function countOffers() {
  let n = 0;
  for (const s of data.skinById.values()) if (s.offer && !s.sale) n++;
  return n;
}

function rail() {
  const q = ui.query.trim().toLowerCase();
  const champs = data.champions.filter((c) => !q || c.name.toLowerCase().includes(q));
  const wished = new Set(wishIds().map((id) => Math.floor(id / 1000)));
  const input = h("input", {
    class: "lu-search",
    type: "search",
    placeholder: t("Find a champion"),
    value: ui.query,
    "aria-label": t("Find a champion"),
    oninput: (e) => {
      ui.query = e.target.value;
      const pos = e.target.selectionStart;
      renderRailOnly();
      const again = ui.el.querySelector(".lu-search");
      again.focus();
      again.setSelectionRange(pos, pos);
    },
    onkeydown: (e) => {
      if (e.key === "Enter" && champs[0]) selectChampion(champs[0].id);
    },
  });
  return h(
    "div",
    { class: "lu-rail" },
    h("label", { class: "lu-search-wrap" }, svg(icons.search), input),
    h(
      "div",
      { class: "lu-rail-list", role: "listbox", "aria-label": t("Champions") },
      champs.length
        ? champs.map((c) =>
            h(
              "button",
              {
                class: "lu-champ" + (c.id === ui.championId ? " is-active" : ""),
                role: "option",
                "aria-selected": c.id === ui.championId ? "true" : "false",
                onclick: () => selectChampion(c.id),
              },
              h("img", { src: c.icon, alt: "", loading: "lazy" }),
              h("span", { class: "lu-champ-name" }, c.name),
              wished.has(c.id) ? h("span", { class: "lu-champ-wish", title: t("Has wishlisted skins") }, svg(icons.heartFill)) : null,
              h("span", { class: "lu-champ-count" }, `${c.ownedCount}/${c.totalCount}`)
            )
          )
        : h("p", { class: "lu-empty-small" }, t("No champion matches “{q}”.", { q: ui.query }))
    )
  );
}

function collectionMain() {
  const c = data.championById.get(ui.championId);
  if (!c) return h("div", { class: "lu-main" }, h("p", { class: "lu-empty" }, t("Pick a champion on the left.")));
  const missing = c.totalCount - c.ownedCount;
  const deals = c.skins.filter((s) => dealOf(s)).length;
  const sentence = [
    t("{n} of {total} skins owned.", { n: c.ownedCount, total: c.totalCount }),
    missing && c.completeCost ? t("{n} RP to complete", { n: fmt(c.completeCost) }) + (euro(c.completeCost) ? ` (${euro(c.completeCost)})` : "") + "." : missing ? "" : t("Complete collection."),
    deals ? t("{n} on sale right now.", { n: deals }) : "",
  ]
    .filter(Boolean)
    .join(" ");
  const skins = c.skins.filter((s) => (ui.owned === "owned" ? s.owned && !s.isBase : ui.owned === "missing" ? !s.owned : true));
  const empty =
    ui.owned === "owned"
      ? t("You don’t own a {champ} skin yet. Switch to “Not owned” to see what’s out there.", { champ: c.name })
      : t("You own every {champ} skin. Switch to “Owned” to see them.", { champ: c.name });
  return h(
    "div",
    { class: "lu-main" },
    h(
      "div",
      { class: "lu-head" },
      h("div", null, h("h2", { class: "lu-title" }, c.name), h("p", { class: "lu-sub" }, sentence)),
      h(
        "div",
        { class: "lu-seg", role: "radiogroup", "aria-label": t("Show skins") },
        [
          ["all", "All"],
          ["owned", `${t("Owned")} ${c.ownedCount}`],
          ["missing", `${t("Not owned")} ${c.totalCount - c.ownedCount}`],
        ].map(([v, label]) =>
          h(
            "button",
            { class: "lu-seg-btn" + (ui.owned === v ? " is-on" : ""), role: "radio", "aria-checked": ui.owned === v ? "true" : "false", onclick: () => ((ui.owned = v), render()) },
            label
          )
        )
      )
    ),
    skins.length
      ? h("div", { class: "lu-grid" }, skins.map(skinCard))
      : h("p", { class: "lu-empty" }, empty)
  );
}

function detail() {
  const skin = data.skinById.get(ui.skinId);
  if (!skin) return null;
  const s = getSettings();
  const deal = dealOf(skin);
  const media =
    s.video && skin.video
      ? h("video", { class: "lu-hero-media", src: skin.video, poster: skin.splash, muted: true, loop: true, autoplay: true, playsinline: true })
      : h("img", { class: "lu-hero-media", src: skin.splash, alt: "" });
  if (media.tagName === "VIDEO") media.muted = true;

  const paths = [];
  if (skin.owned && !skin.isBase) paths.push(h("p", { class: "lu-path is-owned" }, svg(icons.check), t("In your collection.")));
  if (deal) {
    paths.push(
      h(
        "p",
        { class: "lu-path is-deal" },
        svg(icons.tag),
        t(deal.kind === "Your Shop" ? "Your Shop offer: {cost} RP instead of {was}." : "On sale: {cost} RP instead of {was}.", { cost: fmt(deal.cost), was: fmt(deal.original) }),
        deal.endDate && timeLeft(deal.endDate) ? h("span", { class: "lu-path-note" }, ` ${timeLeft(deal.endDate)}.`) : null
      )
    );
  } else if (!skin.owned && skin.price) {
    paths.push(h("p", { class: "lu-path" }, t("{cost} {cur} in the store", { cost: fmt(skin.price.cost), cur: skin.price.currency }) + (euro(skin.price.cost) ? `, ${euro(skin.price.cost)}` : "") + "."));
  } else if (!skin.owned && !skin.isBase) {
    paths.push(h("p", { class: "lu-path is-muted" }, skin.legacy ? t("Legacy skin, not in the store right now.") : t("Not in the store right now.")));
  }
  const hint = shardHint(skin);
  if (hint) paths.push(h("p", { class: "lu-path is-shard" }, svg(icons.shard), hint));
  if (skin.permanentInLoot) paths.push(h("p", { class: "lu-path is-shard" }, svg(icons.shard), "A permanent copy is waiting in your loot."));

  const on = isWished(skin.id);
  const actions = h(
    "div",
    { class: "lu-actions" },
    !skin.owned && !skin.isBase
      ? h(
          "button",
          { class: "lu-btn" + (on ? " is-on" : ""), "aria-pressed": on ? "true" : "false", onclick: () => toggleWish(skin.id) },
          svg(on ? icons.heartFill : icons.heart),
          on ? t("On your wishlist") : t("Add to wishlist")
        )
      : null,
    skin.owned
      ? h(
          "button",
          {
            class: "lu-btn",
            onclick: async (e) => {
              const btn = e.currentTarget;
              btn.disabled = true;
              const ok = await send("POST", "/lol-summoner/v1/current-summoner/summoner-profile", { key: "backgroundSkinId", value: skin.id });
              btn.disabled = false;
              toast(ok ? t("{skin} is now your profile background.", { skin: skin.name }) : t("The client did not accept the profile background. Try again from your profile."), !ok);
            },
          },
          svg(icons.image),
          t("Use as profile background")
        )
      : null,
    h("button", { class: "lu-btn lu-btn-quiet", onclick: closeDetail }, t("Back to skins"))
  );

  return h(
    "section",
    { class: "lu-detail", "aria-label": skin.name },
    media,
    h("div", { class: "lu-hero-fade" }),
    h(
      "div",
      { class: "lu-hero-info" },
      h("h2", { class: "lu-hero-name" }, skin.isBase ? skin.champion : skin.name),
      h("p", { class: "lu-hero-meta" }, [skin.champion, skin.line, skin.rarity, skin.chromas ? t("{n} chromas", { n: skin.chromas }) : null].filter(Boolean).join("  ·  ")),
      skin.description ? h("p", { class: "lu-hero-desc" }, skin.description) : null,
      h("div", { class: "lu-paths" }, paths),
      actions
    )
  );
}

function wishlistMain() {
  const items = wishIds()
    .map((id) => data.skinById.get(id))
    .filter((s) => s && !s.owned);
  if (!items.length) {
    return h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, t("Wishlist")),
      h("p", { class: "lu-empty" }, t("Nothing here yet. Tap the heart on any skin, in the Vault or in champ select, and Lumen tells you when it gets cheaper."))
    );
  }
  items.sort((a, b) => Number(Boolean(dealOf(b))) - Number(Boolean(dealOf(a))) || Number(Boolean(b.shard)) - Number(Boolean(a.shard)) || a.champion.localeCompare(b.champion));
  const full = items.reduce((n, s) => n + (s.price && s.price.currency === "RP" ? s.price.cost : 0), 0);
  const now = items.reduce((n, s) => n + (s.bestCost || 0), 0);
  const deals = items.filter((s) => dealOf(s)).length;
  const sentence = [
    t(items.length === 1 ? "1 skin, {rp} RP at full price" : "{n} skins, {rp} RP at full price", { n: items.length, rp: fmt(full) }) + (euro(full) ? ` (${euro(full)})` : "") + ".",
    deals ? t("{rp} RP if you buy at today’s prices.", { rp: fmt(now) }) : t("Nothing on sale this week."),
  ].join(" ");

  return h(
    "div",
    { class: "lu-main lu-main-solo" },
    h("div", { class: "lu-head" }, h("div", null, h("h2", { class: "lu-title" }, t("Wishlist")), h("p", { class: "lu-sub" }, sentence))),
    h(
      "ol",
      { class: "lu-rows" },
      items.map((s) => {
        const deal = dealOf(s);
        const why = deal
          ? `${deal.kind === "Your Shop" ? t("In Your Shop") : t("On sale")}${timeLeft(deal.endDate) ? `, ${timeLeft(deal.endDate)}` : ""}`
          : s.shard
            ? t("Shard in your loot")
            : s.price
              ? t("Full price")
              : t("Not in the store right now");
        return h(
          "li",
          { class: "lu-row" + (deal ? " has-deal" : "") },
          h("button", { class: "lu-row-hit", "aria-label": t("Open {skin}", { skin: s.name }), onclick: () => ((ui.championId = s.championId), setView("collection"), openDetail(s)) }),
          h("img", { class: "lu-row-art", src: s.tile, alt: "", loading: "lazy" }),
          h("div", { class: "lu-row-text" }, h("div", { class: "lu-row-name" }, s.name), h("div", { class: "lu-row-why" + (deal ? " is-deal" : s.shard ? " is-shard" : "") }, why)),
          h("div", { class: "lu-row-price" }, stateLine(s)),
          heartButton(s, "in-row")
        );
      })
    )
  );
}

function salesMain() {
  const all = [...data.skinById.values()].filter((s) => dealOf(s));
  if (!all.length) {
    return h(
      "div",
      { class: "lu-main lu-main-solo" },
      h("h2", { class: "lu-title" }, t("Deals")),
      h("p", { class: "lu-empty" }, t("The client reports no skin sales for you right now. Weekly sales usually change on Mondays."))
    );
  }
  const wished = all.filter((s) => isWished(s.id));
  const mains = all.filter((s) => !isWished(s.id) && (data.championById.get(s.championId) || {}).mastery > 0);
  const rest = all.filter((s) => !wished.includes(s) && !mains.includes(s));
  const byMastery = (a, b) => (data.championById.get(b.championId).mastery || 0) - (data.championById.get(a.championId).mastery || 0);
  mains.sort(byMastery);
  const group = (title, list) =>
    list.length ? h("section", { class: "lu-group" }, h("h3", { class: "lu-group-title" }, title), h("div", { class: "lu-grid" }, list.map(skinCard))) : null;
  const end = all.map((s) => dealOf(s).endDate).filter(Boolean).sort()[0];
  return h(
    "div",
    { class: "lu-main lu-main-solo" },
    h("div", { class: "lu-head" }, h("div", null, h("h2", { class: "lu-title" }, t("Deals")), h("p", { class: "lu-sub" }, t("{n} skins discounted for you.", { n: all.length }) + (end && timeLeft(end) ? " " + t("The first ones end: {left}.", { left: timeLeft(end) }) : "")))),
    group(t("From your wishlist"), wished),
    group(t("For champions you play"), mains),
    group(t("Everything else"), rest)
  );
}

function settingsPanel() {
  if (!ui.settingsOpen) return null;
  const s = getSettings();
  const row = (key, label, note) =>
    h(
      "label",
      { class: "lu-setting" },
      h("input", { type: "checkbox", checked: s[key], onchange: (e) => setSetting(key, e.target.checked) }),
      h("span", { class: "lu-toggle-box" }),
      h("span", { class: "lu-setting-text" }, h("span", null, label), note ? h("small", null, note) : null)
    );
  const select = (key, options, after) =>
    h(
      "select",
      {
        class: "lu-select",
        "aria-label": key,
        onchange: (e) => {
          setSetting(key, Number(e.target.value));
          if (after) after();
        },
      },
      options.map(([v, label]) => h("option", { value: String(v), selected: s[key] === v }, label))
    );
  return h(
    "div",
    { class: "lu-settings", role: "dialog", "aria-label": t("Lumen settings") },
    row("stage", t("Reactive champ select"), t("Splash stage and skin card while you pick.")),
    row("motion", t("Motion"), t("Slow drift and parallax on the stage.")),
    row("video", t("Animated splashes"), t("Plays the client’s video where a skin has one.")),
    row("saleAlerts", t("Deal alerts"), t("A notice when a wishlisted skin gets cheaper.")),
    row("launcher", t("Lumen button"), t("Ctrl+Shift+L always opens Lumen.")),
    h(
      "div",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Mode selector")), h("small", null, hiddenCount() ? t("{n} items hidden. Customize them in the mode selector.", { n: hiddenCount() }) : t("Nothing hidden. Use “Customize” in the mode selector."))),
      hiddenCount() ? h("button", { class: "lu-btn lu-btn-quiet", onclick: () => (resetModeSelect(), render()) }, t("Show all")) : null
    ),
    h("h3", { class: "lu-settings-title" }, t("Insights")),
    row("csCards", t("Champ select cards"), t("Your matchup record and picks for the draft.")),
    row("filmAuto", t("Open Film Room after games"), t("Otherwise Lumen offers it with a button.")),
    row("playerAnalysis", t("Game analysis"), t("Rank and recent form of every player once the game loads. In normal champ select only teammates the client shows by name; never in ranked champ select.")),
    s.playerAnalysis ? row("playerAnalysisAuto", t("Open it when a game starts"), t("Otherwise open it from Lumen’s command bar or the champ select panel.")) : null,
    row("tiltGuard", "Tilt Guard", t("A short break before the next queue after a losing streak. Solo queue only; in a party it just tells you.")),
    s.tiltGuard
      ? h(
          "div",
          { class: "lu-setting lu-setting-field lu-setting-sub" },
          h("span", { class: "lu-setting-text" }, h("span", null, t("Break after")), h("small", null, t("Losses in a row, and how long the break lasts."))),
          select("tiltLosses", [[2, t("{n} losses", { n: 2 })], [3, t("{n} losses", { n: 3 })]]),
          select("tiltMinutes", [[3, "3 min"], [5, "5 min"], [10, "10 min"]])
        )
      : null,
    h(
      "div",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Games to keep")), h("small", null, t("{n} saved on this PC. The client only shows your last 20 games, so Lumen keeps more as you play.", { n: history.records.length }))),
      select("historyWindow", [[25, "25"], [50, "50"], [100, "100"]], () => syncHistory({ reason: "window" }))
    ),
    h(
      "div",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Lumen history")), h("small", null, t("Deletes Lumen’s saved game summaries. Your match history in the client stays."))),
      h("button", { class: "lu-btn lu-btn-quiet", onclick: () => clearHistory() }, t("Clear"))
    ),
    h(
      "label",
      { class: "lu-setting lu-setting-field" },
      h("span", { class: "lu-setting-text" }, h("span", null, t("Euro per 1,000 RP")), h("small", null, t("Shows a price estimate. Leave at 0 to hide it."))),
      h("input", {
        class: "lu-number",
        type: "number",
        min: "0",
        step: "0.01",
        value: String(s.euroPer1000Rp || 0),
        onchange: (e) => setSetting("euroPer1000Rp", Math.max(0, parseFloat(e.target.value) || 0)),
      })
    )
  );
}

// ---------- rendering ----------

function body() {
  if (!data.ready) {
    return h("div", { class: "lu-body lu-loading" }, h("div", { class: "lu-rail" }, h("div", { class: "lu-skeleton lu-skeleton-rail" })), h("div", { class: "lu-main" }, h("div", { class: "lu-skeleton lu-skeleton-title" }), h("div", { class: "lu-grid" }, Array.from({ length: 8 }, () => h("div", { class: "lu-skeleton lu-skeleton-card" })))));
  }
  if (ui.view === "film") return filmRoomView(render);
  if (ui.view === "wishlist") return h("div", { class: "lu-body is-solo" }, wishlistMain());
  if (ui.view === "sales") return h("div", { class: "lu-body is-solo" }, salesMain());
  return h("div", { class: "lu-body" }, rail(), ui.skinId ? h("div", { class: "lu-main lu-main-detail" }, detail()) : collectionMain());
}

function render() {
  if (!ui.open) return;
  if (!ui.el) {
    ui.el = h("div", { id: "lu-vault", role: "dialog", "aria-modal": "true", "aria-label": "Lumen Vault" });
    document.body.append(ui.el);
  }
  const scroller = ui.el.querySelector(".lu-main, .lu-grid");
  const keep = scroller ? scroller.scrollTop : 0;
  fill(ui.el, h("div", { class: "lu-backdrop" }), h("div", { class: "lu-shell" }, topBar(), body(), settingsPanel()));
  const again = ui.el.querySelector(".lu-main");
  if (again && keep && !ui.skinId) again.scrollTop = keep;
  backdropFor();
}

function renderRailOnly() {
  const old = ui.el && ui.el.querySelector(".lu-rail");
  if (old) old.replaceWith(rail());
}

async function backdropFor() {
  const filmRec = ui.view === "film" ? currentFilmRecord() : null;
  const filmChamp = filmRec ? data.championById.get(filmRec.champ) : null;
  const skin = filmChamp ? filmChamp.skins.find((s) => s.isBase) || filmChamp.skins[0] : data.skinById.get(ui.skinId) || (data.championById.get(ui.championId) || { skins: [] }).skins.find((s) => s.owned && !s.isBase) || (data.championById.get(ui.championId) || { skins: [] }).skins[0];
  const bd = ui.el && ui.el.querySelector(".lu-backdrop");
  if (!bd || !skin) return;
  bd.style.backgroundImage = `url("${skin.splash}")`;
  const pal = await paletteFor(skin.tile || skin.splash);
  if (ui.el) {
    ui.el.style.setProperty("--lu-accent", pal.accent);
    ui.el.style.setProperty("--lu-deep", pal.deep);
    ui.el.style.setProperty("--lu-glow", pal.glow);
  }
}

function setView(v) {
  ui.view = v;
  ui.skinId = 0;
  ui.settingsOpen = false;
  render();
}

function selectChampion(id) {
  ui.championId = id;
  ui.skinId = 0;
  render();
  const main = ui.el.querySelector(".lu-main");
  if (main) main.scrollTop = 0;
}

function openDetail(skin) {
  ui.championId = skin.championId;
  ui.skinId = skin.id;
  ui.view = "collection";
  render();
  const back = ui.el.querySelector(".lu-detail .lu-btn");
  if (back) back.focus({ preventScroll: true });
}

function closeDetail() {
  const id = ui.skinId;
  ui.skinId = 0;
  render();
  const card = ui.el.querySelector(`.lu-skin[aria-label^="${CSS.escape((data.skinById.get(id) || {}).name || "")}"]`);
  if (card) card.focus({ preventScroll: false });
}

function onKey(e) {
  if (!ui.open) return;
  if (e.key === "Escape") {
    e.stopPropagation();
    if (ui.settingsOpen) ((ui.settingsOpen = false), render());
    else if (ui.skinId) closeDetail();
    else closeVault();
  }
}

export function openVault(opts = {}) {
  ui.lastFocus = document.activeElement;
  ui.open = true;
  if (opts.championId) ui.championId = opts.championId;
  if (opts.view) ui.view = opts.view;
  ui.skinId = opts.skinId || 0;
  if (opts.championId) ui.view = "collection";
  if (opts.gameId) {
    film.gameId = opts.gameId;
    film.mode = "game";
    ui.view = "film";
  }
  if (!data.ready) load().then(() => ensureChampion() && render());
  ensureChampion();
  render();
  document.addEventListener("keydown", onKey, true);
  requestAnimationFrame(() => {
    const target = ui.el && (ui.el.querySelector(".lu-detail .lu-btn") || ui.el.querySelector(".lu-search"));
    if (target) target.focus({ preventScroll: true });
  });
}

function ensureChampion() {
  if (!ui.championId && data.champions[0]) ui.championId = data.champions[0].id;
  return true;
}

export function closeVault() {
  ui.open = false;
  ui.settingsOpen = false;
  document.removeEventListener("keydown", onKey, true);
  if (ui.el) ui.el.remove();
  ui.el = null;
  if (ui.lastFocus && ui.lastFocus.focus) ui.lastFocus.focus();
}

export const toggleVault = () => (ui.open ? closeVault() : openVault());

function toast(msg, isError) {
  const T = window.Toast;
  if (T) return isError ? T.error(msg) : T.success(msg);
  console.log("[Lumen]", msg);
}

let historyFrame = 0;
export function initVault() {
  onData(render);
  // Sync progress arrives often; repaint at most once per frame, and only when visible.
  onHistory(() => {
    if (!ui.open || ui.view !== "film") return;
    cancelAnimationFrame(historyFrame);
    historyFrame = requestAnimationFrame(render);
  });
  subscribe(render);
}

export const _vault = ui;

// Champ select cards. Matchup Memory: your record on the hovered champion and
// against the visible enemy picks, plus your best game's runes on one click.
// Smart Pick: during your pick turn, up to three champions from your own pool
// that fit this draft; clicking one hovers it, Lumen never locks.
// Everything renders from the local cache: no match-history calls here.

import { get, send, observe, log } from "../lcu.js";
import { t } from "../i18n.js";
import { h, fill } from "../dom.js";
import { data, onData } from "../data.js";
import { getSettings, subscribe } from "../store.js";
import { csColumn, removeColumn } from "../csroot.js";
import { history, onHistory, champFacts } from "./history.js";
import { matchup, bestRuneGame, smartPick, roleFromPosition } from "./analysis.js";
import { fillChampNames } from "./filmroom.js";

const cs = { session: null, mu: null, pick: null, muOpen: true, muOpenPick: false, facts: new Map(), factsFor: "" };

const champ = (id) => data.championById.get(id) || null;
const name = (id) => (champ(id) ? champ(id).name : "this champion");
const icon = (id) => (champ(id) ? champ(id).icon : `/lol-game-data/assets/v1/champion-icons/${id}.png`);

function me(session) {
  return (session.myTeam || []).find((p) => p.cellId === session.localPlayerCellId) || null;
}

function myPickAction(session) {
  for (const turn of session.actions || []) {
    for (const a of turn || []) {
      if (a.actorCellId === session.localPlayerCellId && a.type === "pick" && a.isInProgress && !a.completed) return a;
    }
  }
  return null;
}

function bannedOrTaken(session) {
  const ids = [];
  for (const turn of session.actions || []) for (const a of turn || []) if (a.completed && a.championId) ids.push(a.championId);
  return ids;
}

// ---------------- runes ----------------

export async function applyRunes(rec, champName) {
  const r = rec.runes;
  if (!r || !r.primary || r.perks.some((p) => !p) || r.shards.some((p) => !p)) return { ok: false, reason: t("That game has no complete rune data.") };
  const pages = await get("/lol-perks/v1/pages", null);
  if (!Array.isArray(pages)) return { ok: false, reason: t("The client did not return your rune pages. Try again in a moment.") };
  const body = { name: `Lumen: ${champName}`, primaryStyleId: r.primary, subStyleId: r.sub, selectedPerkIds: [...r.perks, ...r.shards], current: true };
  const mine = pages.find((p) => p.isDeletable && typeof p.name === "string" && p.name.startsWith("Lumen:"));
  if (mine) {
    const ok = await send("PUT", `/lol-perks/v1/pages/${mine.id}`, { ...mine, ...body });
    if (ok) await send("PUT", "/lol-perks/v1/currentpage", mine.id);
    return ok ? { ok: true } : { ok: false, reason: t("The client did not accept the rune page.") };
  }
  const inv = await get("/lol-perks/v1/inventory", null);
  const editable = pages.filter((p) => p.isDeletable).length;
  const owned = inv && typeof inv.ownedPageCount === "number" ? inv.ownedPageCount : null;
  if (owned === null || editable >= owned) {
    return { ok: false, reason: t("All rune pages are in use. Delete one, or rename one so it starts with “Lumen:”, and Lumen will use it.") };
  }
  const ok = await send("POST", "/lol-perks/v1/pages", body);
  return ok ? { ok: true } : { ok: false, reason: t("The client did not accept the rune page.") };
}

function toast(msg, isError) {
  const T = window.Toast;
  if (T) return isError ? T.error(msg) : T.success(msg);
  log(msg);
}

// ---------------- cards ----------------

function renderMatchup(col, session) {
  const self = me(session);
  const champId = self ? self.championId || self.championPickIntent : 0;
  if (!champId || !history.records.length) {
    if (cs.mu) cs.mu.remove();
    cs.mu = null;
    return;
  }
  if (!cs.mu || !col.contains(cs.mu)) {
    cs.mu = h("aside", { class: "lu-card lu-mu", "aria-live": "polite" });
    const pickCard = col.querySelector(".lu-pick");
    if (pickCard) col.insertBefore(cs.mu, pickCard);
    else col.append(cs.mu);
  }
  const enemies = (session.theirTeam || []).map((p) => p.championId).filter(Boolean);
  const m = matchup(history.records, champId, enemies);
  // Only offer runes that can really be rebuilt.
  const best = bestRuneGame(history.records, champId);
  // During the pick phase space is tight: the card starts folded to one line.
  const picking = Boolean(myPickAction(session));
  const open = picking ? cs.muOpenPick : cs.muOpen;
  const head = h(
    "button",
    {
      class: "lu-mu-head",
      "aria-expanded": open ? "true" : "false",
      onclick: () => {
        if (picking) cs.muOpenPick = !cs.muOpenPick;
        else cs.muOpen = !cs.muOpen;
        render();
      },
    },
    h("span", { class: "lu-card-name" }, t("Your {champ}", { champ: name(champId) })),
    h("span", { class: "lu-mu-record" }, m.mine.games ? t(m.mine.wins === 1 ? "{w} win in {g}" : "{w} wins in {g}", { w: m.mine.wins, g: m.mine.games }) : t("No recent games"))
  );
  if (!open) return fill(cs.mu, head);
  // Three opponents keep the card short enough for the runes button to stay in view.
  const lines = m.vs.slice(0, 3).map((v) => {
    const record = t("{w} of {g} won", { w: v.wins, g: v.games });
    const notes = [v.scope === "any" ? t("on any champion") : "", v.killedBy >= 3 ? t("killed you {n}x", { n: v.killedBy }) + (v.earlyShare >= 0.6 ? ", " + t("early") : "") : ""].filter(Boolean);
    const full =
      t(v.scope === "any" ? "Against {enemy} on any champion" : "Against {enemy}", { enemy: name(v.champ) }) +
      ": " +
      t(v.wins === 1 ? "{w} win in {g} games." : "{w} wins in {g} games.", { w: v.wins, g: v.games }) +
      (v.killedBy >= 3 ? " " + t(v.earlyShare >= 0.6 ? "Killed you {n} times, mostly before 10 minutes." : "Killed you {n} times.", { n: v.killedBy }) : "");
    // Four games or fewer is a hint, not a pattern: drawn quieter.
    return h(
      "li",
      { class: "lu-mu-line" + (v.games < 5 ? " is-thin" : ""), title: full },
      h("img", { src: icon(v.champ), alt: "" }),
      h("span", { class: "lu-mu-text" }, h("b", null, name(v.champ)), h("em", null, record), notes.length ? ` · ${notes.join(" · ")}` : "")
    );
  });
  fill(
    cs.mu,
    head,
    lines.length
      ? h("ul", { class: "lu-mu-lines" }, lines)
      : enemies.length
        ? h("p", { class: "lu-card-note" }, t("Not enough games against these enemies yet."))
        : h("p", { class: "lu-card-note" }, t("Enemy picks show up here once they lock in.")),
    best
      ? h(
          "div",
          { class: "lu-mu-foot" },
          h(
            "button",
            {
              class: "lu-mu-runes",
              title: t("Copy the runes from your best {champ} game into a Lumen page", { champ: name(champId) }),
              onclick: async (e) => {
                const btn = e.currentTarget;
                btn.disabled = true;
                const res = await applyRunes(best, name(champId));
                btn.disabled = false;
                toast(res.ok ? t("Runes from your best {champ} game are set.", { champ: name(champId) }) : res.reason, !res.ok);
              },
            },
            t("Use best-game runes")
          )
        )
      : null
  );
}

async function renderPick(col, session) {
  const action = myPickAction(session);
  if (!action || !history.records.length) {
    if (cs.pick) cs.pick.remove();
    cs.pick = null;
    return;
  }
  const self = me(session);
  const allies = (session.myTeam || []).filter((p) => p !== self).map((p) => p.championId || p.championPickIntent).filter(Boolean);
  const enemies = (session.theirTeam || []).map((p) => p.championId).filter(Boolean);
  const pool = [...new Set(history.records.map((r) => r.champ))];
  const key = [...allies, ...enemies, ...pool].join(",");
  if (cs.factsFor !== key) {
    cs.factsFor = key;
    cs.facts = await champFacts([...allies, ...enemies, ...pool]);
  }
  const picks = smartPick(history.records, { allies, enemies, role: roleFromPosition(self && self.assignedPosition), taken: bannedOrTaken(session) }, cs.facts);
  if (!picks.length) {
    if (cs.pick) cs.pick.remove();
    cs.pick = null;
    return;
  }
  if (!cs.pick || !col.contains(cs.pick)) {
    cs.pick = h("aside", { class: "lu-card lu-pick", "aria-label": t("Picks for this draft") });
    col.append(cs.pick);
  }
  const hovered = self ? self.championId || self.championPickIntent : 0;
  fill(
    cs.pick,
    h("div", { class: "lu-card-name" }, t("Picks for this draft")),
    h(
      "ul",
      { class: "lu-pick-list" },
      picks.map((p) =>
        h(
          "li",
          null,
          h(
            "button",
            {
              class: "lu-pick-row" + (hovered === p.champ ? " is-on" : ""),
              "aria-pressed": hovered === p.champ ? "true" : "false",
              title: t("Hover {champ} (does not lock in)", { champ: name(p.champ) }),
              onclick: () => send("PATCH", `/lol-champ-select/v1/session/actions/${action.id}`, { championId: p.champ }),
            },
            h("img", { src: icon(p.champ), alt: "" }),
            h("span", { class: "lu-pick-text" }, h("b", null, name(p.champ)), h("small", null, p.reasons.slice(0, 2).map(fillChampNames).join(" ")))
          )
        )
      )
    ),
    h("p", { class: "lu-card-note lu-pick-note" }, t("Click to hover. Locking in stays your call."))
  );
}

function render() {
  const session = cs.session;
  if (!session || !getSettings().csCards) {
    if (cs.mu) cs.mu.remove();
    if (cs.pick) cs.pick.remove();
    cs.mu = cs.pick = null;
    return;
  }
  const col = csColumn();
  if (!col) return;
  // The column has two default spots: a compact corner while the champion
  // grid is open, the side of the splash once you have picked.
  const picking = Boolean(myPickAction(session));
  const shell = col.closest(".lu-cs-col");
  shell.classList.toggle("is-pick", picking);
  const label = shell.querySelector(".lu-cs-bar span");
  if (label) label.textContent = picking ? t("Lumen picks") : "Lumen";
  renderMatchup(col, session);
  renderPick(col, session);
}

export function initCsCards() {
  observe("/lol-champ-select/v1/session", (session, event) => {
    if (!session || (event && event.eventType === "Delete")) {
      cs.session = null;
      render();
      removeColumn();
      return;
    }
    cs.session = session;
    render();
  });
  get("/lol-champ-select/v1/session", null).then((s) => s && ((cs.session = s), render()));
  onHistory(() => cs.session && render());
  onData(() => cs.session && render());
  subscribe(() => cs.session && render());
}

// Lumen speaks the client's language. Keys are the English text itself, so
// an untranslated string simply stays English. {name} slots are filled from
// the second argument. Currently: English and German.

let lang = "en";

const DE = {
  // champ select panel
  "Lumen picks": "Lumen-Picks",
  "Show Lumen": "Lumen einblenden",
  "Hide Lumen": "Lumen ausblenden",
  "Show or hide Lumen cards": "Lumen-Karten ein- oder ausblenden",
  "Drag to move. Double-click to reset.": "Ziehen zum Verschieben. Doppelklick setzt zurück.",
  "Your {champ}": "Mit {champ}",
  "{w} wins in {g}": "{w} Siege in {g}",
  "{w} win in {g}": "{w} Sieg in {g}",
  "No recent games": "Keine Spiele zuletzt",
  "{w} of {g} won": "{w} von {g} gewonnen",
  "on any champion": "gesamt",
  "killed you {n}x": "hat dich {n}x getötet",
  "early": "früh",
  "Against {enemy}": "Gegen {enemy}",
  "Against {enemy} on any champion": "Gegen {enemy} mit jedem Champion",
  "{w} wins in {g} games.": "{w} Siege in {g} Spielen.",
  "{w} win in {g} games.": "{w} Sieg in {g} Spielen.",
  "Killed you {n} times.": "Hat dich {n}-mal getötet.",
  "Killed you {n} times, mostly before 10 minutes.": "Hat dich {n}-mal getötet, meist vor Minute 10.",
  "Few games against these enemies so far.": "Bisher wenige Spiele gegen diese Gegner.",
  "Not enough games against these enemies yet.": "Noch zu wenige Spiele gegen diese Gegner.",
  "Enemy picks show up here once they lock in.": "Gegner erscheinen hier, sobald sie gewählt haben.",
  "Use best-game runes": "Runen aus bestem Spiel",
  "Runes set": "Runen gesetzt",
  "Copy the runes from your best {champ} game into a Lumen page": "Übernimmt die Runen aus deinem besten {champ}-Spiel in eine Lumen-Seite",
  "Runes from your best {champ} game are set.": "Runen aus deinem besten {champ}-Spiel sind gesetzt.",
  "That game has no complete rune data.": "Zu diesem Spiel fehlen vollständige Runendaten.",
  "The client did not return your rune pages. Try again in a moment.": "Der Client hat deine Runenseiten nicht geliefert. Versuch es gleich noch einmal.",
  "The client did not accept the rune page.": "Der Client hat die Runenseite nicht angenommen.",
  "All rune pages are in use. Delete one, or rename one so it starts with “Lumen:”, and Lumen will use it.":
    "Alle Runenseiten sind belegt. Lösch eine oder benenne eine so um, dass sie mit „Lumen:“ beginnt, dann nutzt Lumen sie.",
  "Picks for this draft": "Picks für diesen Draft",
  "Hover {champ} (does not lock in)": "{champ} anzeigen (ohne festzulegen)",
  "Click to hover. Locking in stays your call.": "Klick zeigt den Champion an. Festlegen bleibst du.",
  "You won {w} of {g} against {enemy}.": "Gegen {enemy} {w} von {g} gewonnen.",
  "Your team has no magic damage yet.": "Dein Team hat noch keinen magischen Schaden.",
  "Your team has no physical damage yet.": "Dein Team hat noch keinen physischen Schaden.",
  "Your team has no frontline yet.": "Dein Team hat noch keine Frontline.",
  // skin row
  "Default": "Standard",
  "Owned": "Im Besitz",
  "{cost} RP in Your Shop": "{cost} RP in deinem Shop",
  "Legacy, not in store": "Legacy, nicht im Shop",
  "Not in store": "Nicht im Shop",
  "Shard in loot": "Splitter in der Beute",
  "Add to wishlist": "Auf die Wunschliste",
  "Remove from wishlist": "Von der Wunschliste nehmen",
  "Open in the Lumen Vault": "Im Lumen Vault öffnen",
  "Open this champion in the Lumen Vault": "Diesen Champion im Lumen Vault öffnen",
  "ends within the hour": "endet in unter einer Stunde",
  "{n} h left": "noch {n} Std.",
  "{n} days left": "noch {n} Tage",
  // launcher and toasts
  "Open Lumen Vault (Ctrl+Shift+L)": "Lumen Vault öffnen (Strg+Umschalt+L)",
  "Lumen  ·  Ctrl+Shift+L": "Lumen  ·  Strg+Umschalt+L",
  "Lumen: open Vault": "Lumen: Vault öffnen",
  "Lumen: wishlist": "Lumen: Wunschliste",
  "Lumen: deals": "Lumen: Angebote",
  "{skin} from your wishlist is {cost} RP in Your Shop.": "{skin} von deiner Wunschliste kostet {cost} RP in deinem Shop.",
  "{skin} from your wishlist is {cost} RP this week.": "{skin} von deiner Wunschliste kostet diese Woche {cost} RP.",
  "1 more wishlisted skin is discounted.": "1 weiterer Skin von deiner Wunschliste ist reduziert.",
  "{n} more wishlisted skins are discounted.": "{n} weitere Skins von deiner Wunschliste sind reduziert.",
  // post-game
  "Your {n} deaths and your lane, on the map": "Deine {n} Tode und deine Lane auf der Karte",
  "This game on the map": "Dieses Spiel auf der Karte",
  "Dismiss": "Schließen",
  // tilt guard
  "{n} losses in a row": "{n} Niederlagen in Folge",
  "Lumen paused this queue. Your break ends in ": "Lumen hat die Suche angehalten. Deine Pause endet in ",
  "After {n} losses in a row, your next game was a win {w} of {s} times.": "Nach {n} Niederlagen in Folge hast du das nächste Spiel {w} von {s} Mal gewonnen.",
  "Get up, drink something, look at something far away. The next game will still be there.":
    "Steh kurz auf, trink etwas, schau in die Ferne. Das nächste Spiel läuft dir nicht weg.",
  "Take the break": "Pause machen",
  "Queue anyway": "Trotzdem suchen",
  "You set this up in Lumen’s settings. Turn it off there any time.": "Das hast du in den Lumen-Einstellungen eingerichtet. Dort kannst du es jederzeit ausschalten.",
  "{n} losses in a row. You are in a party, so Lumen leaves the queue alone. Your break would end in {left}.":
    "{n} Niederlagen in Folge. Du bist in einer Gruppe, also lässt Lumen die Suche laufen. Deine Pause würde in {left} enden.",
};

const WORDS_DE = { two: "zwei", three: "drei", four: "vier", five: "fünf" };

export function setLang(l) {
  lang = /^de/i.test(String(l || "")) ? "de" : "en";
  document.documentElement.dataset.luLang = lang;
}
export const getLang = () => lang;

export function t(key, vars) {
  const s = (lang === "de" && DE[key]) || key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}

// Number words ("two") for the few sentences that use them.
export function word(en) {
  return lang === "de" ? WORDS_DE[en] || en : en;
}

export async function detectLang(get) {
  const r = await get("/riotclient/region-locale", null);
  setLang((r && (r.locale || r.webLanguage)) || document.documentElement.lang || navigator.language);
  return lang;
}

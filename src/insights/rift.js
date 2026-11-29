import { t } from "../i18n.js";
// Summoner's Rift geometry. Game coordinates run from the blue fountain
// (bottom left, about 0,0) to the red fountain (top right, about 14870,14980).
// zoneOf names the area a point is in; toMap places it on the client's own
// map art (map11.png from the match-history plugin).

export const RIFT_MAX_X = 14870;
export const RIFT_MAX_Y = 14980;

export function zoneOf(x, y) {
  const u = x / RIFT_MAX_X;
  const w = y / RIFT_MAX_Y;
  if (u < 0.24 && w < 0.24) return { area: "base", side: null, half: 100 };
  if (u > 0.76 && w > 0.76) return { area: "base", side: null, half: 200 };
  if ((u < 0.14 && w > 0.26) || (w > 0.86 && u < 0.74)) return { area: "top", side: null, half: null };
  if ((w < 0.14 && u > 0.26) || (u > 0.86 && w < 0.74)) return { area: "bot", side: null, half: null };
  if (Math.abs(u - w) < 0.075) return { area: "mid", side: null, half: null };
  if (Math.abs(u + w - 1) < 0.075) return { area: "river", side: u < w ? "top" : "bot", half: null };
  return { area: "jungle", side: w > u ? "top" : "bot", half: u + w < 1 ? 100 : 200 };
}

// Calibrated on the two fountain markers in map11.png (3708 px square, the
// art is symmetric: blue at 0.112/0.888, red at 0.888/0.112).
// Recheck on a live client if markers look shifted.
export function toMap(x, y) {
  return { u: 0.0901 + 5.564e-5 * x, v: 0.9137 - 5.571e-5 * y };
}

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Where a death happened, as a phrase with its preposition ("in your jungle",
// "auf der Botlane"), seen from the player's own side.
export function zoneIn(zone, mySide) {
  switch (zone.area) {
    case "base":
      return t(zone.half === mySide ? "in your base" : "in the enemy base");
    case "river":
      return t(zone.side === "top" ? "in the top-side river" : "in the bot-side river");
    case "jungle":
      return t(zone.half === mySide ? "in your jungle" : "in the enemy jungle");
    default:
      return t(`in ${zone.area} lane`);
  }
}

// Human label for a zone, seen from the player's own side.
export function zoneLabel(zone, mySide) {
  switch (zone.area) {
    case "base":
      return zone.half === mySide ? "your base" : "the enemy base";
    case "river":
      return `the ${zone.side}-side river`;
    case "jungle":
      return zone.half === mySide ? "your jungle" : "the enemy jungle";
    default:
      return `${zone.area} lane`;
  }
}

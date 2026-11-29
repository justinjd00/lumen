// The champ select root element and Lumen's right-hand card column inside it.
// The skin card, Matchup Memory and Smart Pick all stack in this column.

const ROOT_SELECTORS = [".champion-select", "#champion-select", ".champ-select-root"];

export function findRoot() {
  for (const s of ROOT_SELECTORS) {
    const el = document.querySelector(s);
    if (el) return el;
  }
  return null;
}

export function csColumn(root = findRoot()) {
  if (!root) return null;
  let col = root.querySelector(":scope > .lu-cs-col");
  if (!col) {
    col = document.createElement("div");
    col.className = "lu-cs-col";
    root.append(col);
  }
  return col;
}

export function removeColumn() {
  document.querySelectorAll(".lu-cs-col").forEach((el) => el.remove());
}

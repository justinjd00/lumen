/**
 * @name Lumen
 * @author justinjd00
 * @description Reactive champ select and a skin Vault with wishlist, deals and shard hints. Client-side only.
 * @link https://github.com/justinjd00/lumen
 */

import css from "./styles.css";
import { bindSocket, log, get } from "./lcu.js";
import { detectLang } from "./i18n.js";
import { load, watch } from "./data.js";
import { initStage, setVaultOpener } from "./stage.js";
import { initVault, openVault } from "./vault.js";
import { initLauncher } from "./launcher.js";
import { initHistory, history, syncHistory } from "./insights/history.js";
import { initPostgame, setPostgameOpener, _postgame } from "./insights/postgame.js";
import { initCsCards } from "./insights/cscards.js";
import { initTiltGuard, _tilt } from "./insights/tiltguard.js";
import { initModeSelect, _modeSelect } from "./modeselect.js";
import { initPlayers, openPlayers, _players } from "./insights/lobby.js";

function injectStyles() {
  if (document.getElementById("lumen-styles")) return;
  const tag = document.createElement("style");
  tag.id = "lumen-styles";
  tag.textContent = css;
  document.head.append(tag);
}

export function init(context) {
  if (context && context.socket) bindSocket(context.socket);
}

async function load_() {
  injectStyles();
  // Language first, so every label is built in the client's language.
  await Promise.race([detectLang(get), new Promise((r) => setTimeout(r, 1500))]);
  setVaultOpener(openVault);
  initVault();
  initStage();
  initLauncher();
  watch();
  initHistory();
  setPostgameOpener(openVault);
  initPostgame();
  initCsCards();
  initTiltGuard();
  initModeSelect();
  initPlayers();
  // The client needs a moment after start before store and loot answer.
  setTimeout(load, 2500);
  window.Lumen = { open: openVault, reload: load, history, syncHistory, _postgame, _tilt, _modeSelect, players: openPlayers, _players };
  log("ready");
}

export { load_ as load };

import "./style.css";
import { grids, homeSeed, words } from "./levels.js";
import { registerOffline } from "./offline.js";
import { createShell } from "./shell.js";

registerOffline();

createShell(document.querySelector("#app"), {
  words,
  grids,
  homeSeed,
});

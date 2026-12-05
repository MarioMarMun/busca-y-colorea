import "@fontsource/fredoka/latin-400.css";
import "@fontsource/fredoka/latin-500.css";
import "@fontsource/fredoka/latin-600.css";
import "./style.css";
import { grids, homeSeed, words } from "./levels.js";
import { createShell } from "./shell.js";
import { watchVersion } from "./version.js";

watchVersion(__BUILD_ID__);

createShell(document.querySelector("#app"), {
  words,
  grids,
  homeSeed,
});
